create extension if not exists pgcrypto;

create type public.user_role as enum ('Client', 'Developer');
create type public.issue_status as enum ('Open', 'In Progress', 'Resolved');
create type public.issue_severity as enum ('Low', 'Medium', 'High');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role public.user_role not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  name text not null,
  url text not null,
  join_code text not null unique,
  description text not null default 'Website review project',
  initials text not null,
  color text not null default '#6257E8',
  created_at timestamptz not null default now()
);

create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  assigned_to uuid not null references public.profiles(id) on delete restrict,
  image_path text not null,
  pins jsonb not null default '[]'::jsonb
    check (jsonb_typeof(pins) = 'array'),
  title text not null,
  description text not null,
  severity public.issue_severity not null,
  expected text not null,
  status public.issue_status not null default 'Open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index issues_project_id_idx on public.issues(project_id);
create index issues_status_idx on public.issues(status);
create index project_members_user_id_idx on public.project_members(user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    coalesce(new.email, ''),
    case
      when coalesce(new.raw_user_meta_data ->> 'role', 'Client') = 'Developer'
        then 'Developer'::public.user_role
      else 'Client'::public.user_role
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_project_member(project uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.project_members
    where project_id = project
      and user_id = auth.uid()
  );
$$;

create or replace function public.join_project(code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  project uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if (select role from public.profiles where id = auth.uid()) <> 'Client' then
    raise exception 'Only clients can join projects';
  end if;

  select id
  into project
  from public.projects
  where upper(join_code) = upper(trim(code))
  limit 1;

  if project is null then
    raise exception 'Project code not found';
  end if;

  insert into public.project_members (project_id, user_id)
  values (project, auth.uid())
  on conflict (project_id, user_id) do nothing;

  return project;
end;
$$;

revoke all on function public.join_project(text) from public, anon;
grant execute on function public.join_project(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.issues enable row level security;

create policy "profiles read own row"
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy "developers create projects"
on public.projects for insert
to authenticated
with check (
  owner_id = auth.uid()
  and exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'Developer'
  )
);

create policy "members read projects"
on public.projects for select
to authenticated
using (
  owner_id = auth.uid()
  or public.is_project_member(id)
);

create policy "owners update projects"
on public.projects for update
to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "members read project memberships"
on public.project_members for select
to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.projects
    where id = project_id
      and owner_id = auth.uid()
  )
);

create policy "members read issues"
on public.issues for select
to authenticated
using (
  exists (
    select 1 from public.projects
    where id = project_id
      and owner_id = auth.uid()
  )
  or public.is_project_member(project_id)
);

create policy "clients submit issues"
on public.issues for insert
to authenticated
with check (
  reporter_id = auth.uid()
  and status = 'Open'
  and assigned_to = (
    select owner_id
    from public.projects
    where id = project_id
  )
  and exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'Client'
  )
  and public.is_project_member(project_id)
);

create policy "owners update issues"
on public.issues for update
to authenticated
using (
  exists (
    select 1 from public.projects
    where id = project_id
      and owner_id = auth.uid()
  )
)
with check (
  assigned_to = (
    select owner_id
    from public.projects
    where id = project_id
  )
  and exists (
    select 1 from public.projects
    where id = project_id
      and owner_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('issue-screenshots', 'issue-screenshots', false)
on conflict (id) do nothing;

create policy "project members read screenshots"
on storage.objects for select
to authenticated
using (
  bucket_id = 'issue-screenshots'
  and (
    exists (
      select 1 from public.projects
      where id = (storage.foldername(name))[1]::uuid
        and owner_id = auth.uid()
    )
    or public.is_project_member((storage.foldername(name))[1]::uuid)
  )
);

create policy "project members upload screenshots"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'issue-screenshots'
  and (
    exists (
      select 1 from public.projects
      where id = (storage.foldername(name))[1]::uuid
        and owner_id = auth.uid()
    )
    or (
      exists (
        select 1 from public.profiles
        where id = auth.uid()
          and role = 'Client'
      )
      and public.is_project_member((storage.foldername(name))[1]::uuid)
    )
  )
);

alter publication supabase_realtime add table public.issues;
