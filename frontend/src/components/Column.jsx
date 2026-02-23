import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import TaskCard from './TaskCard'
import AddCardButton from './AddCardButton'

function Column({ column, tasks, onDelete, onAddTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: 'column',
      column: column
    }
  })

  const taskIds = tasks.map(task => task.id)

  return (
    <div className="column">
      <div className="column-header">
        <div className="column-title">
          {column.title}
          <span className="task-count">{tasks.length}</span>
        </div>
        <div className="column-actions">
          <button className="btn btn-sm" onClick={() => {
            const newTitle = prompt('Edit column title:', column.title)
            if (newTitle?.trim()) {
              // We'll need to handle column update, for now just alert
              alert('Update column to: ' + newTitle.trim())
            }
          }}>Edit</button>
          <button className="btn btn-sm btn-danger" onClick={onDelete}>Delete</button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`tasks-container ${isOver ? 'drag-over' : ''}`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>

        <AddCardButton columnId={column.id} onAdd={onAddTask} />
      </div>
    </div>
  )
}

export default Column
