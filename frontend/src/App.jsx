import { useState } from 'react'
import KanbanBoard from './components/KanbanBoard'
import './App.css'

const initialColumns = [
  { id: 'todo', title: 'To Do' },
  { id: 'inprogress', title: 'In Progress' },
  { id: 'done', title: 'Done' }
]

const initialTasks = [
  { id: 'task1', columnId: 'todo', title: 'Design homepage', description: 'Create wireframes and mockups', priority: 'high', dueDate: '2024-12-15' },
  { id: 'task2', columnId: 'todo', title: 'Set up CI/CD', description: 'Configure GitHub Actions', priority: 'medium', dueDate: '2024-12-20' },
  { id: 'task3', columnId: 'inprogress', title: 'Implement authentication', description: 'Add JWT login and registration', priority: 'high', dueDate: '2024-12-10' },
  { id: 'task4', columnId: 'inprogress', title: 'Database schema', description: 'Design and migrate DB', priority: 'medium', dueDate: '2024-12-12' },
  { id: 'task5', columnId: 'done', title: 'Project setup', description: 'Initialize repo and dependencies', priority: 'low', dueDate: '2024-12-01' },
  { id: 'task6', columnId: 'done', title: 'Requirements doc', description: 'Gather and document requirements', priority: 'medium', dueDate: '2024-12-05' }
]

function App() {
  const [columns, setColumns] = useState(initialColumns)
  const [tasks, setTasks] = useState(initialTasks)

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (!over || active.id === over.id) return

    const taskId = active.id
    const newColumnId = over.data.current?.sortable.containerId

    if (!newColumnId) return

    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, columnId: newColumnId } : task
      )
    )
  }

  const getTasksByColumn = (columnId) => {
    return tasks.filter(task => task.columnId === columnId)
  }

  const addColumn = (title) => {
    const newColumn = {
      id: 'col-' + Date.now(),
      title: title
    }
    setColumns(prev => [...prev, newColumn])
  }

  const addTask = (columnId, taskData) => {
    const newTask = {
      id: 'task-' + Date.now(),
      columnId: columnId,
      title: taskData.title,
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || ''
    }
    setTasks(prev => [...prev, newTask])
  }

  const deleteColumn = (columnId) => {
    if (window.confirm('Delete this column and all its tasks?')) {
      setColumns(prev => prev.filter(col => col.id !== columnId))
      setTasks(prev => prev.filter(task => task.columnId !== columnId))
    }
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Kanban Board</h1>
        <div className="user-info">
          <span>Demo User</span>
          <button className="btn-logout" onClick={() => alert('Logout clicked')}>Logout</button>
        </div>
      </header>

      <main className="container">
        <div className="board-selector">
          <div>
            <h2>Select Board</h2>
            <select className="board-select" onChange={() => {}}>
              <option value="">-- Select a Board --</option>
              <option value="default" selected>Default Board</option>
            </select>
          </div>
          <div className="board-controls">
            <button className="btn btn-primary" onClick={() => alert('Create Board')}>New Board</button>
          </div>
        </div>

        <KanbanBoard
          columns={columns}
          getTasksByColumn={getTasksByColumn}
          onDragEnd={handleDragEnd}
          onAddColumn={addColumn}
          onDeleteColumn={deleteColumn}
          onAddTask={addTask}
        />
      </main>
    </div>
  )
}

export default App
