import { useState } from 'react'
import { useBoardStore } from '../../../stores/boardStore'
import './AddCardButton.css'

interface AddCardButtonProps {
  columnId?: string
  onAdd?: (title: string, description?: string) => void
  onAdded?: () => void
}

export function AddCardButton({ columnId, onAdd, onAdded }: AddCardButtonProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const addCard = useBoardStore((state) => state.addCard)

  const handleAdd = () => {
    if (title.trim()) {
      if (onAdd) {
        onAdd(title.trim(), description.trim() || undefined)
      } else if (columnId) {
        addCard(columnId, title.trim(), description.trim() || undefined)
      }
      onAdded?.()
      setTitle('')
      setDescription('')
      setIsAdding(false)
    }
  }

  if (isAdding) {
    return (
      <div className="add-card-button-form">
        <input
          type="text"
          placeholder="Card title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          autoFocus
          className="add-card-input"
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="add-card-textarea"
        />
        <div className="add-card-actions">
          <button
            className="add-card-submit"
            onClick={handleAdd}
          >
            Add
          </button>
          <button
            className="add-card-cancel"
            onClick={() => {
              setIsAdding(false)
              setTitle('')
              setDescription('')
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <button
      className="add-card-button"
      onClick={() => setIsAdding(true)}
      style={{ marginTop: '0.5rem' }}
    >
      + Add Card
    </button>
  )
}