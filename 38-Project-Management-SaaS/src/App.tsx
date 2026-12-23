import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [newWorkspace, setNewWorkspace] = useState<string>('');
  const [newProject, setNewProject] = useState<string>('');
  const [newTask, setNewTask] = useState<string>('');
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    axios.get('/api/workspaces').then(r => setWorkspaces(r.data)).catch(e => setError('Failed to load workspaces'));
  }, []);

  const createWorkspace = async () => {
    if (!newWorkspace.trim()) return;
    setError('');
    try {
      const res = await axios.post('/api/workspaces', { name: newWorkspace });
      setWorkspaces(prev => [...prev, res.data]);
      setNewWorkspace('');
    } catch (e) {
      setError('Failed to create workspace');
    }
  };

  const loadProject = (id: string) => {
    axios.get(`/api/workspaces/${id}/projects`).then(r => {
      setProjects(r.data);
      setTasks([]);
      setActivity([]);
    }).catch(e => setError('Failed to load projects'));
  };

  const loadTasks = (projectId: string) => {
    axios.get(`/api/projects/${id}/tasks`).then(r => setTasks(r.data)).catch(e => setError('Failed to load tasks'));
  };

  const loadActivity = (workspaceId: string) => {
    axios.get(`/api/activity?workspaceId=${workspaceId}`).then(r => setActivity(r.data)).catch(e => setError('Failed to load activity'));
  };

  const createProject = async () => {
    if (!newProject.trim() || !selectedWorkspace) return;
    setError('');
    try {
      await axios.post(`/api/workspaces/${selectedWorkspace}/projects`, { title: newProject });
      loadProject(selectedWorkspace!);
      setNewProject('');
    } catch (e) {
      setError('Failed to create project');
    }
  };

  const createTask = async () => {
    if (!newTaskTitle.trim() || !selectedWorkspace) return;
    setError('');
    try {
      await axios.post(`/api/projects/${selectedWorkspace}/tasks`, { title: newTaskTitle, priority: 'medium' });
      loadTasks(selectedWorkspace!);
      setNewTaskTitle('');
    } catch (e) {
      setError('Failed to create task');
    }
  };

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      await axios.patch(`/api/tasks/${taskId}`, { status });
      const task = tasks.find(t => t.id === taskId);
      if (task) task.status = status;
      setTasks([...tasks]); // force re-render
    } catch (e) {
      setError('Failed to update task');
    }
  };

  return (
    <div className="app">
      <header>
        <h1>📊 Project Management SaaS</h1>
      </header>

      <section className="workspaces">
        <h2>Workspaces</h2>
        <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
          <input
            type="text"
            value={newWorkspace}
            onChange={e => setNewWorkspace(e.target.value)}
            placeholder="Create new workspace..."
            style={{flex: 1, padding: 6}}
          />
          <button onClick={createWorkspace} style={{padding: '6px 12px'}}>Create</button>
        </div>
        {workspaces.map((ws: any) => (
          <div key={ws.id} style={{marginBottom: 12, padding: 8, background: '#f8f9fa', borderRadius: 4}}>
            <strong>{ws.name}</strong>
            <button onClick={() => { setSelectedWorkspace(ws.id); loadProject(ws.id); loadTasks(ws.id); loadActivity(ws.id); }} style={{marginLeft: 8, float: 'right'}}>View</button>
          </div>
        ))}
      </section>

      {selectedWorkspace && (
        <section>
          <h2>Project Workspace: {selectedWorkspace}</h2>

          <section>
            <h3>Projects</h3>
            <input
              type="text"
              value={newProject}
              onChange={e => setNewProject(e.target.value)}
              placeholder="Create new project..."
              style={{width: '50%', padding: 6, marginRight: 8}}
            />
            <button onClick={createProject} style={{padding: '6px 12px'}}>Create</button>
          </section>

          <section>
            <h3>Tasks</h3>
            {projects.length > 0 ? (
              projects.map((p: any) => (
              <div key={p.id}>
                <h4>{p.title}</h4>
                {tasks.length > 0 ? tasks.filter((t: any) => t.projectId === p.id).map((t: any) => (
                  <div key={t.id} style={{marginBottom: 4, padding: 4, background: '#f1f1f1', borderRadius: 3}}>
                    <strong>{t.title}</strong> - {t.status}
                    {t.dueDate && <span style={{fontSize: 0.75, color: '#666'}}>Due: {t.dueDate}</span>}
                    <button style={{float: 'right', marginLeft: 4, background: '#007bff', color: 'white', border: 'none', padding: '3px 6px', borderRadius: 3, fontSize: 0.75}} onClick={() => updateTaskStatus(t.id, 'inprogress')}>In Prog</button>
                    <button style={{float: 'right', marginLeft: 4, background: '#28a745', color: 'white', border: 'none', padding: '3px 6px', borderRadius: 3, fontSize: 0.75}} onClick={() => updateTaskStatus(t.id, 'done')}>Done</button>
                  </div>
                )) : (
                  <p>No tasks</p>
                )}
              </div>
              ))
            ) : (
              <p>No projects yet. Create a project above.</p>
            )}
          </section>

          <section>
            <h3>Activity Log</h3>
            {activity.length > 0 ? activity.map((a: any) => (
              <div key={a.id} style={{fontSize: 0.85, color: '#555', marginBottom: 4}}>
                <strong>{a.action}</strong> - {a.details || ''}
              </div>
            )) : <p>No activity yet.</p>}
          </section>
        </section>
      )}
    </div>
  );
}

export default App;
