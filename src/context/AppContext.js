import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import { decode } from 'base64-arraybuffer';
import { supabase } from '../lib/supabase';

const AppContext = createContext(null);
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, value => {
    const random = Math.floor(Math.random() * 16);
    const digit = value === 'x' ? random : (random & 0x3) | 0x8;
    return digit.toString(16);
  });
}

function mapProject(project) {
  return {
    id: project.id,
    owner_id: project.owner_id,
    name: project.name,
    url: project.url,
    code: project.join_code,
    initials: project.initials,
    color: project.color,
    description: project.description,
  };
}

function mapIssue(issue) {
  return {
    id: issue.id,
    projectId: issue.project_id,
    title: issue.title,
    description: issue.description,
    expected: issue.expected,
    severity: issue.severity,
    status: issue.status,
    reporter: issue.reporter_id,
    assignee: issue.assigned_to,
    date: new Date(issue.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    pins: issue.pins || [],
    image_path: issue.image_path,
  };
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadProfile(authUser) {
    setLoading(true);
    if (!authUser) {
      setUser(null);
      setProjects([]);
      setIssues([]);
      setLoading(false);
      setDataLoading(false);
      return;
    }
    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('id,email,role,full_name')
      .eq('id', authUser.id)
      .maybeSingle();
    if (profileError) throw profileError;
    const role = data?.role || 'Client';
    const email = data?.email || authUser.email || '';
    setUser({
      id: authUser.id,
      email,
      role,
      name:
        data?.full_name ||
        email.split('@')[0].replace(/[._-]/g, ' ') ||
        'PixelProof user',
    });
    setLoading(false);
  }

  async function refreshProjects() {
    const { data, error: queryError } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (queryError) throw queryError;
    setProjects((data || []).map(mapProject));
  }

  async function refreshIssues() {
    const { data, error: queryError } = await supabase
      .from('issues')
      .select('*')
      .order('created_at', { ascending: false });
    if (queryError) throw queryError;
    setIssues((data || []).map(mapIssue));
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      loadProfile(data.session?.user).catch(nextError =>
        setError(nextError.message),
      );
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadProfile(nextSession?.user).catch(nextError =>
        setError(nextError.message),
      );
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    setDataLoading(true);
    Promise.all([refreshProjects(), refreshIssues()])
      .catch(nextError => setError(nextError.message))
      .finally(() => setDataLoading(false));
    const channel = supabase
      .channel('pixelproof-issues')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'issues' },
        () => refreshIssues().catch(nextError => setError(nextError.message)),
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [user?.id]);

  async function login(email, password) {
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError) throw authError;
  }

  async function register(email, password, role) {
    setError('');
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role } },
    });
    if (authError) throw authError;
    if (!data.session) {
      throw new Error('Registration did not create a session.');
    }
    return 'signed-in';
  }

  async function logout() {
    const { error: authError } = await supabase.auth.signOut();
    if (authError) throw authError;
  }

  async function createProject(name, url) {
    if (user?.role !== 'Developer') return;
    const code =
      'PP' +
      Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X');
    const { error: insertError } = await supabase.from('projects').insert({
      owner_id: user.id,
      name,
      url,
      join_code: code,
      initials: name.slice(0, 2).toUpperCase(),
      color: '#6257E8',
      description: 'Website review project',
    });
    if (insertError) throw insertError;
    await refreshProjects();
  }

  async function joinProject(code) {
    if (user?.role !== 'Client') return false;
    const { data, error: rpcError } = await supabase.rpc('join_project', {
      code,
    });
    if (rpcError) throw rpcError;
    await refreshProjects();
    await refreshIssues();
    return Boolean(data);
  }

  async function addIssue(projectId, values) {
    if (user?.role !== 'Client') throw new Error('Only clients can submit reports.');
    const project = projects.find(item => item.id === projectId);
    if (!project) throw new Error('Project not found.');
    const issueId = uuid();
    const extension = values.mimeType?.includes('png') ? 'png' : 'jpg';
    const imagePath = `${projectId}/${issueId}.${extension}`;
    let body;
    if (Platform.OS === 'web') {
      body = await (await fetch(values.imageUri)).arrayBuffer();
    } else {
      const base64 = await new File(values.imageUri).base64();
      body = decode(base64);
    }
    const { error: uploadError } = await supabase.storage
      .from('issue-screenshots')
      .upload(imagePath, body, {
        contentType: values.mimeType || 'image/jpeg',
      });
    if (uploadError) throw uploadError;
    const { error: insertError } = await supabase.from('issues').insert({
      id: issueId,
      project_id: projectId,
      reporter_id: user.id,
      assigned_to: project.owner_id,
      image_path: imagePath,
      pins: values.pins,
      title: values.title,
      description: values.description,
      severity: values.severity,
      expected: values.expected,
      status: 'Open',
    });
    if (insertError) throw insertError;
    await refreshIssues();
  }

  async function updateIssue(id, values) {
    if (user?.role !== 'Developer') return;
    const { error: updateError } = await supabase
      .from('issues')
      .update(values)
      .eq('id', id);
    if (updateError) throw updateError;
    await refreshIssues();
  }

  async function getSignedImageUrl(imagePath) {
    const { data, error: signedError } = await supabase.storage
      .from('issue-screenshots')
      .createSignedUrl(imagePath, 3600);
    if (signedError) throw signedError;
    return data.signedUrl;
  }

  const value = useMemo(
    () => ({
      session,
      user,
      projects,
      issues,
      loading: loading || dataLoading,
      error,
      login,
      register,
      logout,
      createProject,
      joinProject,
      addIssue,
      updateIssue,
      getSignedImageUrl,
      refreshProjects,
      refreshIssues,
    }),
    [session, user, projects, issues, loading, dataLoading, error],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export const useApp = () => useContext(AppContext);
