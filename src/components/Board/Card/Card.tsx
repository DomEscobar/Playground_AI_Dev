import { useState, useCallback } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { useBoardStore } from '../../../stores/boardStore'
import { Card as CardType, VerdictType } from '../../../types'
import { InlineEdit } from '../../Common/InlineEdit'
import { Modal } from '../../Common/Modal'

interface CardProps {
  card: CardType
  columnId: string
  activeId: string | null
  activeType: 'column' | 'card' | null
}

export function Card(props: CardProps) {
  const { card, columnId } = props
  const updateCard = useBoardStore((state) => state.updateCard)
  const deleteCard = useBoardStore((state) => state.deleteCard)
  const setCardVerdict = useBoardStore((state) => state.setCardVerdict)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState(card.title)
  const [modalDesc, setModalDesc] = useState(card.description || '')
  const [modalVerdictType, setModalVerdictType] = useState<VerdictType>(card.verdict?.type || 'pending')
  const [modalVerdictContext, setModalVerdictContext] = useState(card.verdict?.context || '')
  const [modalVerifierName, setModalVerifierName] = useState(card.verdict?.verifiedBy || '')

  const openModal = useCallback(() => {
    setModalTitle(card.title)
    setModalDesc(card.description || '')
    setModalVerdictType(card.verdict?.type || 'pending')
    setModalVerdictContext(card.verdict?.context || '')
    setModalVerifierName(card.verdict?.verifiedBy || '')
    setIsModalOpen(true)
  }, [card])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
  }, [])

  const handleModalSave = useCallback(() => {
    if (modalTitle.trim()) {
      updateCard(card.id, modalTitle.trim(), modalDesc.trim() || undefined, undefined)
      setCardVerdict(
        card.id,
        modalVerdictType,
        modalVerdictContext.trim() || undefined,
        modalVerifierName.trim() || undefined
      )
      closeModal()
    }
  }, [card.id, modalTitle, modalDesc, modalVerdictType, modalVerdictContext, modalVerifierName, updateCard, setCardVerdict, closeModal])

  const handleDelete = useCallback(() => {
    if (window.confirm('Delete this card?')) {
      deleteCard(card.id)
      closeModal()
    }
  }, [card.id, deleteCard, closeModal])

  const handleInlineTitleSave = useCallback((newTitle: string) => {
    updateCard(card.id, newTitle.trim(), card.description || undefined, undefined)
  }, [card.id, card.description, updateCard])
  
  const {
    attributes,
    listeners,
    setNodeRef: setCardRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'card',
      columnId: columnId,
    },
  })
  
  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1,
  }
  
  return (
    <div
      ref={setCardRef}
      style={style}
      className={`card ${isDragging ? 'dragging' : ''}`}
      {...attributes}
      {...listeners}
    >
      <div className="card-header">
        <InlineEdit
          value={card.title}
          onSave={handleInlineTitleSave}
          className="card-title"
          placeholder="Card title"
        />
        <div className="card-actions">
          <button
            onClick={(e) => {
              e.stopPropagation()
              openModal()
            }}
            title="Edit card"
          >
            ✏️
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            title="Delete card"
          >
            🗑️
          </button>
        </div>
      </div>
      {card.description && <div className="card-description">{card.description}</div>}
      
      {/* Verdict Section */}
      <div className="card-verdict">
        {card.verdict ? (
          <div className={`verdict-display verdict-${card.verdict.type}`}>
            <div className="verdict-header">
              <span className="verdict-type">{card.verdict.type.replace('_', ' ')}</span>
            </div>
            {card.verdict.context && (
              <div className="verdict-context">{card.verdict.context}</div>
            )}
            {card.verdict.verifiedBy && (
              <div className="verdict-meta">
                By {card.verdict.verifiedBy} • {card.verdict.verifiedAt && new Date(card.verdict.verifiedAt).toLocaleDateString()}
              </div>
            )}
          </div>
        ) : (
          <button
            className="verdict-add-btn"
            onClick={(e) => {
              e.stopPropagation()
              openModal()
            }}
            title="Add verification verdict"
          >
            ✓ Verify
          </button>
        )}
      </div>
      
      {/* Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Edit Card">
        <div className="modal-section">
          <label className="modal-label">Title</label>
          <input
            type="text"
            value={modalTitle}
            onChange={(e) => setModalTitle(e.target.value)}
            placeholder="Card title"
            autoFocus
          />
        </div>
        
        <div className="modal-section">
          <label className="modal-label">Description</label>
          <textarea
            value={modalDesc}
            onChange={(e) => setModalDesc(e.target.value)}
            placeholder="Add description (optional)"
          />
        </div>
        
        <div className="modal-section">
          <label className="modal-label">Verdict</label>
          <select
            value={modalVerdictType}
            onChange={(e) => setModalVerdictType(e.target.value as VerdictType)}
          >
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="needs_revision">Needs Revision</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        
        <div className="modal-section">
          <label className="modal-label">Context/Notes (optional)</label>
          <textarea
            value={modalVerdictContext}
            onChange={(e) => setModalVerdictContext(e.target.value)}
            placeholder="Add context or notes"
          />
        </div>
        
        <div className="modal-section">
          <label className="modal-label">Verified By (optional)</label>
          <input
            type="text"
            value={modalVerifierName}
            onChange={(e) => setModalVerifierName(e.target.value)}
            placeholder="Verifier name"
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
