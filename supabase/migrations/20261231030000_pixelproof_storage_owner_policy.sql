create or replace function public.is_project_owner(project uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.projects
    where id = project
      and owner_id = auth.uid()
  );
$$;

revoke all on function public.is_project_owner(uuid) from public, anon;
grant execute on function public.is_project_owner(uuid) to authenticated;

drop policy if exists "project members read screenshots"
on storage.objects;

create policy "project members read screenshots"
on storage.objects for select
to authenticated
using (
  bucket_id = 'issue-screenshots'
  and (
    public.is_project_owner((storage.foldername(name))[1]::uuid)
    or public.is_project_member((storage.foldername(name))[1]::uuid)
  )
);

drop policy if exists "project members upload screenshots"
on storage.objects;

create policy "project members upload screenshots"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'issue-screenshots'
  and (
    public.is_project_owner((storage.foldername(name))[1]::uuid)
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
