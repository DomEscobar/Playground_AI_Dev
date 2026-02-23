import { useState, useCallback } from 'react'
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Card as CardType } from '../../../types'
import { Card } from '../Card/Card'
import { AddCardButton } from '../AddCardButton/AddCardButton'
import { useBoardStore } from '../../../stores/boardStore'
import { InlineEdit } from '../../Common/InlineEdit'
import { Modal } from '../../Common/Modal'

interface ColumnProps {
  column: { id: string; title: string; order: number }
  cards: CardType[]
  activeId: string | null
  activeType: 'column' | 'card' | null
}

export function Column(props: ColumnProps) {
  const { column, cards } = props
  const updateColumn = useBoardStore((state) => state.updateColumn)
  const deleteColumn = useBoardStore((state) => state.deleteColumn)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState(column.title)

  const openModal = useCallback(() => {
    setModalTitle(column.title)
    setIsModalOpen(true)
  }, [column.title])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
  }, [])

  const handleModalSave = useCallback(() => {
    if (modalTitle.trim()) {
      updateColumn(column.id, modalTitle.trim())
      closeModal()
    }
  }, [column.id, modalTitle, updateColumn, closeModal])

  const handleDelete = useCallback(() => {
    if (window.confirm(`Delete column "${column.title}" and all its cards?`)) {
      deleteColumn(column.id)
      closeModal()
    }
  }, [column.id, column.title, deleteColumn, closeModal])

  const handleInlineTitleSave = useCallback((newTitle: string) => {
    updateColumn(column.id, newTitle.trim())
  }, [column.id, updateColumn])
  
  const {
    attributes,
    listeners,
    setNodeRef: setColumnRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: 'column' },
  })
  
  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1,
  }
  
  return (
    <div
      ref={setColumnRef}
      style={style}
      className={`column ${isDragging ? 'dragging' : ''}`}
      {...attributes}
      {...listeners}
    >
      <div className="column-header">
        <InlineEdit
          value={column.title}
          onSave={handleInlineTitleSave}
          className="column-title"
          placeholder="Column title"
        />
        <div className="column-actions">
          <button
            onClick={(e) => {
              e.stopPropagation()
              openModal()
            }}
            title="Edit column"
          >
            ✏️
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            title="Delete column"
          >
            🗑️
          </button>
        </div>
      </div>
      
      <div className="column-cards">
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <Card
              key={card.id}
              card={card}
              columnId={column.id}
              activeId={props.activeId}
              activeType={props.activeType}
            />
          ))}
        </SortableContext>
        {cards.length === 0 && (
          <div className="empty-column">Drop cards here or add new ones</div>
        )}
      </div>
      
      <AddCardButton columnId={column.id} />
      
      {/* Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Edit Column">
        <div className="modal-section">
          <label className="modal-label">Title</label>
          <input
            type="text"
            value={modalTitle}
            onChange={(e) => setModalTitle(e.target.value)}
            placeholder="Column title"
            autoFocus
          />
        </div>
        
        <div className="modal-buttons">
          <button className="btn-primary" onClick={handleModalSave}>
            Save
          </button>
          <button className="btn-secondary" onClick={handleDelete}>
            Delete
          </button>
          <button className="btn-secondary" onClick={closeModal}>
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  )
}
