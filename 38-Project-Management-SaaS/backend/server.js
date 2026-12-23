/* Project Management SaaS Server with SQLite */
import express from 'express';
import http from 'http';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

async function setupDB() {
  const db = await open({
    filename: path.join(process.cwd(), 'pm.db'),
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS team_members (
      id TEXT PRIMARY KEY,
      workspaceId TEXT NOT NULL,
      userId TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      joinedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (workspaceId) REFERENCES workspaces(id)
    );
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      workspaceId TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (workspaceId) REFERENCES workspaces(id)
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      projectId TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'todo',
      priority TEXT DEFAULT 'medium',
      dueDate TEXT,
      assignedTo TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (projectId) REFERENCES projects(id)
    );
    CREATE TABLE IF NOT EXISTS activity_log (
      id TEXT PRIMARY KEY,
      workspaceId TEXT,
      userId TEXT,
      action TEXT NOT NULL,
      targetId TEXT,
      details TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    );
  `);
  console.log('PM SaaS Database ready');
  return db;
}

const app = express();
app.use(express.json());

// Middleware: check workspace member role
function requireMember(workspaceId, minRole = 'member') {
  return async (req, res, next) => {
    const db = await setupDB();
    const userId = req.session?.userId || 'guest';
    const member = await db.get(
      'SELECT role FROM team_members WHERE workspaceId = ? AND userId = ?',
      [workspaceId, userId]
    );
    if (!member) return res.status(403).json({ error: 'Not a member of this workspace' });
    const roleOrder = { guest: 0, member: 1, admin: 2, owner: 3 };
    if ((roleOrder[member.role] || 0) < (roleOrder[minRole] || 0)) {
      return res.status(403).json({ error: `Insufficient role: ${member.role} required ${minRole}` });
    }
    next();
  };
}

// API: List workspaces
app.get('/api/workspaces', async (req, res) => {
  const db = await setupDB();
  const workspaces = await db.all('SELECT id, name, createdAt FROM workspaces');
  res.json(workspaces);
});

// API: Create workspace
app.post('/api/workspaces', async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const db = await setupDB();
  const id = `ws-${Math.random().toString(36).substr(2, 9)}`;
  await db.run('INSERT INTO workspaces (id, name) VALUES (?, ?)', [id, name]);
  // Add creator as owner
  await db.run('INSERT INTO team_members (id, workspaceId, userId, role) VALUES (?, ?, ?, ?)', [id, id, 'owner']);
  res.json({ id, name, owner: true });
});

// API: List projects in a workspace
app.get('/api/workspaces/:id/projects', async (req, res) => {
  const db = await setupDB();
  const projects = await db.all('SELECT id, title, description, createdAt FROM projects WHERE workspaceId = ?', [req.params.id]);
  res.json(projects);
});

// API: Create project
app.post('/api/workspaces/:id/projects', requireMember('workspaceId'), async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const db = await setupDB();
  const id = `proj-${Math.random().toString(36).substr(2, 9)}`;
  await db.run('INSERT INTO projects (id, workspaceId, title, description) VALUES (?, ?, ?, ?)', [id, req.params.id, title, description || '']);
  // Log activity
  await db.run('INSERT INTO activity_log (id, workspaceId, userId, action, targetId, details) VALUES (?, ?, ?, ?, ?, ?)',
    [id, req.params.id, req.session?.userId || 'owner', 'project_created', id, `Created project: ${title}`]);
  res.json({ id, title, description });
});

// API: List tasks in a project
app.get('/api/projects/:id/tasks', async (req, res) => {
  const db = await setupDB();
  const tasks = await db.all(`
    SELECT t.*, u.name as assigneeName
    FROM tasks t
    LEFT JOIN (SELECT userId, 'user' as name FROM team_members LIMIT 1) u ON t.assignedTo = u.userId
    WHERE t.projectId = ?
    ORDER BY t.dueDate ASC NULLS LAST, t.createdAt DESC
  `, [req.params.id]);
  res.json(tasks);
});

// API: Create task
app.post('/api/projects/:id/tasks', requireMember('workspaceId', 'member'), async (req, res) => {
  const { title, description, priority, dueDate, assignedTo } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const db = await setupDB();
  const id = `task-${Math.random().toString(36).substr(2, 9)}`;
  await db.run('INSERT INTO tasks (id, projectId, title, description, status, priority, dueDate, assignedTo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, req.params.id, title, description || '', 'todo', priority || 'medium', dueDate || null, assignedTo || null]);
  // Log activity
  await db.run('INSERT INTO activity_log (id, workspaceId, userId, action, targetId, details) VALUES (?, ?, ?, ?, ?, ?)',
    [id, req.params.id.substring(0, 2), req.session?.userId || 'owner', 'task_created', id, `Created task: ${title}`]);
  res.json({ id, title, status: 'todo' });
});

// API: Update task status
app.patch('/api/tasks/:id', requireMember('workspaceId', 'member'), async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status required' });
  const db = await setupDB();
  await db.run('UPDATE tasks SET status = ? WHERE id = ?', [status, req.params.id]);
  // Log activity
  await db.run('INSERT INTO activity_log (id, workspaceId, userId, action, targetId, details) VALUES (?, ?, ?, ?, ?, ?)',
    [id, req.params.id.substring(0, 2), req.session?.userId || 'owner', 'task_updated', req.params.id, `Status updated to: ${status}`]);
  res.json({ status });
});

// API: Get activity log
app.get('/api/activity', requireMember('workspaceId', 'member'), async (req, res) => {
  const db = await setupDB();
  const logs = await db.all('SELECT * FROM activity_log ORDER BY createdAt DESC LIMIT 50');
  res.json(logs);
});

// Start server
let server;
async function startServer() {
  const db = await setupDB();
  server = app.listen(process.env.PORT || 3004, async () => {
    console.log(`PM SaaS server running at http://localhost:${process.env.PORT || 3004}`);
  });
}

startServer();

process.on('SIGTERM', async () => {
  if (server) server.close();
  process.exit(0);
});
