import { useState } from 'react'
import './AddCardButton.css'

function AddCardButton({ columnId, onAdd }) {
  const [isAdding, setIsAdding] = useState(false)
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: ''
  })
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    if (!taskData.title.trim()) {
      newErrors.title = 'Title is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (field, value) => {
    setTaskData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleAdd = () => {
    if (validateForm()) {
      onAdd?.({
        title: taskData.title.trim(),
        description: taskData.description.trim() || undefined,
        priority: taskData.priority,
        dueDate: taskData.dueDate || undefined
      })
      setTaskData({ title: '', description: '', priority: 'medium', dueDate: '' })
      setErrors({})
      setIsAdding(false)
    }
  }

  const handleCancel = () => {
    setTaskData({ title: '', description: '', priority: 'medium', dueDate: '' })
    setErrors({})
    setIsAdding(false)
  }

  if (isAdding) {
    return (
      <div className="add-task-form">
        <div className="form-group">
          <input
            type="text"
            placeholder="Task title"
            value={taskData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className={errors.title ? 'error' : ''}
            autoFocus
          />
          {errors.title && <div className="error-message">{errors.title}</div>}
        </div>
        <div className="form-group">
          <textarea
            placeholder="Description (optional)"
            value={taskData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            rows="2"
          />
        </div>
        <div className="form-row">
          <select
            value={taskData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input
            type="date"
            value={taskData.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
          />
        </div>
        <div className="form-actions">
          <button className="btn btn-primary btn-sm" onClick={handleAdd}>Add</button>
          <button className="btn btn-sm" onClick={handleCancel}>Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <button
      className="add-task"
      onClick={() => setIsAdding(true)}
    >
      <div className="add-task-icon">+</div>
      <div>Add Task</div>
    </button>
  )
}

export default AddCardButton