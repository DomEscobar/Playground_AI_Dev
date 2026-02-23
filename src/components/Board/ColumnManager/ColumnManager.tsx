import { useState } from 'react'
import { useBoardStore } from '../../../stores/boardStore'
import type { Column as ColumnType } from '../../../types'
import './ColumnManager.css'

export function ColumnManager() {
  const columns = useBoardStore((state) => state.columns).sort((a, b) => a.order - b.order)
  const addColumn = useBoardStore((state) => state.addColumn)
  const deleteColumn = useBoardStore((state) => state.deleteColumn)

  const [newColumnTitle, setNewColumnTitle] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const handleAdd = () => {
    if (newColumnTitle.trim()) {
      addColumn(newColumnTitle.trim())
      setNewColumnTitle('')
      setIsAdding(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd()
    } else if (e.key === 'Escape') {
      setNewColumnTitle('')
      setIsAdding(false)
    }
  }

  const handleDelete = (column: ColumnType) => {
    if (window.confirm(`Delete column "${column.title}" and all its cards?`)) {
      deleteColumn(column.id)
    }
  }

  const toggleAddForm = () => {
    if (isAdding) {
      setNewColumnTitle('')
      setIsAdding(false)
    } else {
      setIsAdding(true)
    }
  }

  return (
    <div className="column-manager">
      <div className="column-manager-header">
        <h3>Column Management</h3>
      </div>

      <div className="column-manager-content">
        <div className="column-list">
          {columns.map((column) => (
            <div key={column.id} className="column-manager-item">
              <span className="column-manager-item-title">{column.title}</span>
              <button
                className="column-manager-delete"
                onClick={() => handleDelete(column)}
                title={`Delete ${column.title}`}
              >
                &times;
              </button>
            </div>
          ))}
        </div>

        {isAdding && (
          <div className="column-manager-add-form">
            <input
              type="text"
              placeholder="Column title"
              value={newColumnTitle}
              onChange={(e) => setNewColumnTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              className="column-manager-input"
            />
            <button className="column-manager-add-btn" onClick={handleAdd}>
              Add
            </button>
            <button className="column-manager-cancel-btn" onClick={toggleAddForm}>
              Cancel
            </button>
          </div>
        )}

        {!isAdding && (
          <button className="column-manager-add-toggle" onClick={toggleAddForm}>
            + Add Column
          </button>
        )}
      </div>
    </div>
  )
}
