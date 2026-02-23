import { useState } from 'react'
import { DndContext, DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useBoardStore } from '../../stores/boardStore'
import { Column } from './Column/Column'
import { AddColumn } from './AddColumn/AddColumn'
import { ColumnManager } from './ColumnManager/ColumnManager'
import { Modal } from '../Common/Modal'

export function Board() {
  const columns = useBoardStore((state) => state.columns)
  const cards = useBoardStore((state) => state.cards)
  const reorderColumns = useBoardStore((state) => state.reorderColumns)
  const reorderCards = useBoardStore((state) => state.reorderCards)
  
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeType, setActiveType] = useState<'column' | 'card' | null>(null)
  const [showColumnManager, setShowColumnManager] = useState(false)
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
    setActiveType(event.active.data.current?.type as 'column' | 'card')
  }
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (!over || active.id === over.id) {
      setActiveId(null)
      setActiveType(null)
      return
    }
    
    if (activeType === 'column') {
      reorderColumns(active.id as string, over.id as string)
    } else if (activeType === 'card') {
      const activeCard = cards.find((c) => c.id === active.id)
      const targetOverColumnId = (over.data.current?.type === 'column') 
        ? over.id as string 
        : cards.find((c) => c.id === over.id)?.columnId
      
      if (activeCard && targetOverColumnId) {
        reorderCards(
          active.id as string,
          over.id as string,
          activeCard.columnId,
          targetOverColumnId
        )
      }
    }
    
    setActiveId(null)
    setActiveType(null)
  }
  
  const sortedColumns = [...columns].sort((a, b) => a.order - b.order)
  
  return (
    <div className="board">
      <div className="board-toolbar">
        <button
          className="column-manager-toggle"
          onClick={() => setShowColumnManager(true)}
          title="Manage columns"
        >
          Manage Columns
        </button>
      </div>
      
      <DndContext
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sortedColumns.map((col) => col.id)}
          strategy={verticalListSortingStrategy}
        >
          {sortedColumns.map((column) => (
            <Column
              key={column.id}
              column={column}
              cards={cards.filter((card) => card.columnId === column.id).sort((a, b) => a.order - b.order)}
              activeId={activeId}
              activeType={activeType}
            />
          ))}
        </SortableContext>
        <AddColumn />
      </DndContext>
      
      <Modal
        isOpen={showColumnManager}
        onClose={() => setShowColumnManager(false)}
        title="Manage Columns"
      >
        <ColumnManager />
      </Modal>
    </div>
  )
}


