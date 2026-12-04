import React, { createContext, useContext, useState } from 'react';
import { initialProjects, initialIssues } from '../data/demo';

const AppContext = createContext(null);
const canManageProjects = role => role === 'Admin' || role === 'Developer';

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState(initialProjects);
  const [issues, setIssues] = useState(initialIssues);
  const [joined, setJoined] = useState(['p1', 'p2']);
  function login(email, role) {
    const name = email.split('@')[0].replace(/[._-]/g, ' ');
    setUser({ email, role, name: name || 'Demo user' });
  }
  function logout() { setUser(null); }
  function createProject(name, url) {
    if (!canManageProjects(user?.role)) return;
    const id = 'p' + Date.now();
    const code = 'PP' + Date.now().toString(36).slice(-6).toUpperCase();
    setProjects(old => [...old, { id, name, url, code, initials: name.slice(0, 2).toUpperCase(), color: '#6257E8', description: 'Website review project' }]);
  }
  function joinProject(code) {
    if (user?.role !== 'Client') return false;
    const project = projects.find(p => p.code === code.trim().toUpperCase());
    if (!project) return false;
    setJoined(old => old.includes(project.id) ? old : [...old, project.id]);
    return true;
  }
  function addIssue(projectId, values) {
    if (user?.role !== 'Client') return;
    setIssues(old => [{ ...values, id: 'PP-' + (1000 + Date.now()).toString().slice(-7), projectId, status: 'Open', reporter: user.name, assignee: 'Unassigned', date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }, ...old]);
  }
  function updateIssue(id, values) {
    if (!canManageProjects(user?.role)) return;
    setIssues(old => old.map(i => i.id === id ? { ...i, ...values } : i));
  }
  const visibleProjects = user?.role === 'Client' ? projects.filter(p => joined.includes(p.id)) : projects;
  return <AppContext.Provider value={{ user, login, logout, projects: visibleProjects, issues, createProject, joinProject, addIssue, updateIssue }}>{children}</AppContext.Provider>;
}
export const useApp = () => useContext(AppContext);
