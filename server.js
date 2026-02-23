import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import Task from './models/Task.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(__dirname));

let tasks = [];
let nextId = 1;

const sampleTasks = [
  new Task(nextId++, 'Design homepage mockup', 'Create wireframes and high-fidelity mockups', 'todo', 'high', 'Alice'),
  new Task(nextId++, 'Set up development environment', 'Install Node.js, React, and required dependencies', 'todo', 'medium', 'Bob'),
  new Task(nextId++, 'Implement user authentication', 'Add login and registration endpoints', 'inprogress', 'high', 'Charlie'),
  new Task(nextId++, 'Write unit tests', 'Cover main service functions with tests', 'done', 'medium', 'Dana'),
  new Task(nextId++, 'Deploy to production', 'Configure CI/CD pipeline and deploy to AWS', 'todo', 'high', 'Eve'),
];

tasks = sampleTasks;

app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

app.post('/api/tasks', (req, res) => {
  const { title, description, status, priority, assignee } = req.body;

  if (!title || !status) {
    return res.status(400).json({ error: 'Title and status are required' });
  }

  const task = new Task(
    nextId++,
    title,
    description || '',
    status,
    priority || 'medium',
    assignee || ''
  );

  tasks.push(task);
  res.status(201).json(task);
});

app.put('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, description, status, priority, assignee } = req.body;

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    title: title || tasks[taskIndex].title,
    description: description !== undefined ? description : tasks[taskIndex].description,
    status: status || tasks[taskIndex].status,
    priority: priority || tasks[taskIndex].priority,
    assignee: assignee !== undefined ? assignee : tasks[taskIndex].assignee
  };

  res.json(tasks[taskIndex]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks.splice(taskIndex, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
