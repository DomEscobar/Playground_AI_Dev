import { useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  closestCorners,
  CollisionDetection
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import Column from './Column'
import TaskCard from './TaskCard'
import { restrictToWindowEdges } from '@dnd-kit/modifiers'

function KanbanBoard({ columns, getTasksByColumn, onDragEnd, onAddColumn, onDeleteColumn, onAddTask }) {
  const [activeTask, setActiveTask] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event) => {
    const { active } = event
    const task = getTasksByColumn(active.data.current?.sortable.containerId)
      .find(t => t.id === active.id)
    setActiveTask(task || null)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over || active.id === over.id) return

    const overId = over.id
    const overColumn = columns.find(col => col.id === overId)

    if (overColumn) {
      onDragEnd({
        active: { id: active.id },
        over: { 'data': { 'current': { 'sortable': { 'containerId': overColumn.id } } } }
      })
    }
  }

  const customCollisionDetection = (args) => {
    const pointerIntersections = args.droppableContainers.filter(container => {
      const { rect } = args.measurements.getClientRect(container.id)
      const { x, y } = args.measurements.getClientCoordinates(args.active.id)
      return (
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom
      )
    })

    if (pointerIntersections.length > 0) {
      return pointerIntersections
    }

    return closestCorners(args)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={customCollisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {columns.map(column => (
        <Column
          key={column.id}
          column={column}
          tasks={getTasksByColumn(column.id)}
          onDelete={() => onDeleteColumn(column.id)}
          onAddTask={(taskData) => onAddTask(column.id, taskData)}
        />
        ))}
        <div className="add-column" onClick={() => {
          const title = prompt('Enter column title:')
          if (title?.trim()) {
            onAddColumn(title.trim())
          }
        }}>
          + Add Column
        </div>
      </div>

      <DragOverlay>
        {activeTask ? (
          <TaskCard task={activeTask} isDragging />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default KanbanBoard
