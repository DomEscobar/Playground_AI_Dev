import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { useBoardStore } from '../../../stores/boardStore'

export function AddColumn() {
  const addColumn = useBoardStore((state) => state.addColumn)
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  
  const handleAdd = () => {
    if (title.trim()) {
      addColumn(title.trim())
      setTitle('')
      setIsAdding(false)
    }
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd()
    } else if (e.key === 'Escape') {
      setIsAdding(false)
      setTitle('')
    }
  }
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: 'add-column',
    data: { type: 'add-column' },
  })
  
  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
  }
  
  if (isAdding) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="column"
        {...attributes}
        {...listeners}
      >
        <div className="column-header">
          <input
            type="text"
            placeholder="Column title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            className="inline-form-input"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <div className="inline-form">
          <button className="inline-form-submit" onClick={handleAdd}>
            Add Column
          </button>
          <button
            className="inline-form-cancel"
            onClick={() => {
              setIsAdding(false)
              setTitle('')
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="add-column"
      onClick={() => setIsAdding(true)}
      {...attributes}
      {...listeners}
    >
      + Add Column
    </div>
  )
}
