import { useState } from 'react'
import { useBoardStore } from '../../../stores/boardStore'

interface AddCardProps {
  columnId: string
  onAdded?: () => void
}

export function AddCard({ columnId, onAdded }: AddCardProps) {
  const addCard = useBoardStore((state) => state.addCard)

  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const handleAdd = () => {
    if (title.trim()) {
      addCard(columnId, title.trim(), description.trim() || undefined)
      setTitle('')
      setDescription('')
      setIsAdding(false)
      onAdded?.()
    }
  }

  if (isAdding) {
    return (
      <div className="inline-form">
        <input
          type="text"
          placeholder="Card title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          autoFocus
          className="inline-form-input"
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="inline-form-textarea"
        />
        <div className="inline-form-actions">
          <button
            className="inline-form-submit"
            onClick={handleAdd}
          >
            Add
          </button>
          <button
            className="inline-form-cancel"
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
      className="add-card"
      onClick={() => setIsAdding(true)}
      style={{ marginTop: '0.5rem' }}
    >
      + Add Card
    </button>
  )
}
