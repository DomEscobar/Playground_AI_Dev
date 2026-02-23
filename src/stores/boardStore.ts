import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Column, Card, VerdictType } from '../types'

interface BoardState {
  columns: Column[];
  cards: Card[];
  
  // Column actions
  addColumn: (title: string) => void;
  updateColumn: (id: string, title: string) => void;
  deleteColumn: (id: string) => void;
  
  // Card actions
  addCard: (columnId: string, title: string, description?: string) => void;
  updateCard: (id: string, title?: string, description?: string, columnId?: string) => void;
  deleteCard: (id: string) => void;
  setCardVerdict: (id: string, verdict: VerdictType, context?: string, verifiedBy?: string) => void;
  
  // Reordering
  reorderColumns: (activeId: string, overId: string) => void;
  reorderCards: (activeId: string, overId: string, _sourceColumnId: string, targetColumnId: string) => void;
}

const generateId = () => `_${Math.random().toString(36).substr(2, 9)}`

const initialColumns: Column[] = [
  { id: 'col-1', title: 'To Do', order: 0 },
  { id: 'col-2', title: 'In Progress', order: 1 },
  { id: 'col-3', title: 'Done', order: 2 },
]

const initialCards: Card[] = [
  { id: 'card-1', title: 'Research competitors', description: 'Analyze top 5 competitors', columnId: 'col-1', order: 0 },
  { id: 'card-2', title: 'Create wireframes', description: 'Design low-fidelity wireframes', columnId: 'col-1', order: 1 },
  { id: 'card-3', title: 'Setup repository', description: 'Initialize git and install dependencies', columnId: 'col-2', order: 0 },
  { id: 'card-4', title: 'Implement authentication', description: 'Add login/signup pages', columnId: 'col-2', order: 1 },
  { id: 'card-5', title: 'Project kickoff', description: 'Meet with stakeholders', columnId: 'col-3', order: 0 },
]

export const useBoardStore = create<BoardState>()(
  persist(
    (set) => ({
      columns: initialColumns,
      cards: initialCards,
      
      addColumn: (title) => {
        const newColumn: Column = {
          id: generateId(),
          title,
          order: Date.now(),
        }
        set((state) => ({
          columns: [...state.columns, newColumn].sort((a, b) => a.order - b.order),
        }))
      },
      
      updateColumn: (id, title) => {
        set((state) => ({
          columns: state.columns.map((col) => (col.id === id ? { ...col, title } : col)),
        }))
      },
      
      deleteColumn: (id) => {
        set((state) => ({
          columns: state.columns.filter((col) => col.id !== id),
          cards: state.cards.filter((card) => card.columnId !== id),
        }))
      },
      
      addCard: (columnId, title, description) => {
        const columnCards = useBoardStore.getState().cards.filter((card) => card.columnId === columnId)
        const maxOrder = columnCards.length > 0 ? Math.max(...columnCards.map((c) => c.order)) : -1
        
        const newCard: Card = {
          id: generateId(),
          title,
          description,
          columnId,
          order: maxOrder + 1,
        }
        set((state) => ({
          cards: [...state.cards, newCard],
        }))
      },
      
      updateCard: (id, title, description, columnId) => {
        set((state) => ({
          cards: state.cards.map((card) =>
            card.id === id
              ? {
                  ...card,
                  title: title ?? card.title,
                  description: description ?? card.description,
                  columnId: columnId ?? card.columnId,
                }
              : card
          ),
        }))
      },
      
       deleteCard: (id) => {
         set((state) => ({
           cards: state.cards.filter((card) => card.id !== id),
         }))
       },
       
       setCardVerdict: (id, verdict, context, verifiedBy) => {
         set((state) => ({
           cards: state.cards.map((card) =>
             card.id === id
               ? {
                   ...card,
                   verdict: {
                     type: verdict,
                     context,
                     verifiedAt: new Date().toISOString(),
                     verifiedBy,
                   },
                 }
               : card
           ),
         }))
       },
       
       reorderColumns: (activeId, overId) => {
         set((state) => {
           const columns = [...state.columns]
           const activeIndex = columns.findIndex((col) => col.id === activeId)
           const overIndex = columns.findIndex((col) => col.id === overId)
           
           if (activeIndex === -1 || overIndex === -1) return state
           
           const [removed] = columns.splice(activeIndex, 1)
           columns.splice(overIndex, 0, removed)
           
           return {
             columns: columns.map((col, index) => ({ ...col, order: index })),
           }
         })
       },
       
       reorderCards: (activeId, overId, _sourceColumnId, targetColumnId) => {
         set((state) => {
           const cards = [...state.cards]
           const activeIndex = cards.findIndex((card) => card.id === activeId)
           const overIndex = cards.findIndex((card) => card.id === overId)
           
           if (activeIndex === -1) return state
           
           const [removed] = cards.splice(activeIndex, 1)
           removed.columnId = targetColumnId
           
           if (overIndex !== -1) {
             cards.splice(overIndex, 0, removed)
           } else {
             cards.push(removed)
           }
           
           // Reorder cards within each column
           const grouped: Record<string, Card[]> = {}
           state.columns.forEach((col) => {
             grouped[col.id] = []
           })
           
           cards.forEach((card) => {
             if (grouped[card.columnId]) {
               grouped[card.columnId].push(card)
             }
           })
           
           Object.keys(grouped).forEach((columnId) => {
             grouped[columnId].forEach((card, index) => {
               card.order = index
             })
           })
           
           return { cards }
         })
       },
    }),
    {
      name: 'kanban-board-storage',
    }
  )
)
