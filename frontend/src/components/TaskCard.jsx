import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function TaskCard({ task, isDragging = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task: task,
      columnId: task.columnId
    }
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging || isSortableDragging ? 0.5 : 1,
    rotate: isDragging || isSortableDragging ? 2 : 0
  }

  const getPriorityClass = (priority) => {
    switch(priority) {
      case 'low': return 'priority-low'
      case 'medium': return 'priority-medium'
      case 'high': return 'priority-high'
      default: return 'priority-medium'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const isOverdue = (dateString) => {
    if (!dateString) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dueDate = new Date(dateString)
    dueDate.setHours(0, 0, 0, 0)
    return dueDate < today
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="task-card"
      {...attributes}
      {...listeners}
    >
      <div className="task-header">
        <div className="task-title">{task.title}</div>
        <div className="task-actions">
          <button onClick={(e) => { e.stopPropagation(); alert('Edit task: ' + task.id) }}>Edit</button>
          <button onClick={(e) => { e.stopPropagation(); alert('Delete task: ' + task.id) }}>Delete</button>
        </div>
      </div>

      {task.description && (
        <div className="task-description">{task.description}</div>
      )}

      <div className="task-footer">
        <span className={`task-priority ${getPriorityClass(task.priority)}`}>
          {task.priority}
        </span>
        {task.dueDate && (
          <span className={`task-due-date ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
            📅 {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  )
}

export default TaskCard
