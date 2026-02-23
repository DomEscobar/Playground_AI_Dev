import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { Column } from '../components/Board/Column/Column'
import { useBoardStore } from '../stores/boardStore'
import { Card as CardType } from '../types'

// Mock the store
jest.mock('../stores/boardStore', () => ({
  useBoardStore: jest.fn(),
}))

// Mock DndContext and SortableContext to avoid drag-and-drop complexities
jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

jest.mock('@dnd-kit/sortable', () => ({
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: () => {},
    transform: null,
    transition: undefined,
    isDragging: false,
  }),
  SortableContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  verticalListSortingStrategy: {},
}))

// Mock Modal component
jest.mock('../components/Common/Modal', () => ({
  Modal: ({ isOpen, onClose, children, title }: any) =>
    isOpen ? (
      <div data-testid="modal">
        <button onClick={onClose}>Close</button>
        <h2>{title}</h2>
        {children}
      </div>
    ) : null,
}))

// Mock Card component
jest.mock('../components/Board/Card/Card', () => ({
  Card: ({ card }: { card: CardType }) => (
    <div data-testid={`card-${card.id}`}>{card.title}</div>
  ),
}))

describe('Column Component', () => {
  const mockColumn = { id: 'col-1', title: 'Test Column', order: 0 }
  const mockCards: CardType[] = [
    { id: 'card-1', title: 'Card 1', description: 'Desc 1', columnId: 'col-1', order: 0 },
    { id: 'card-2', title: 'Card 2', description: 'Desc 2', columnId: 'col-1', order: 1 },
  ]

  const mockUpdateColumn = jest.fn()
  const mockDeleteColumn = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useBoardStore as jest.Mock).mockImplementation((selector) => {
      const state = {
        updateColumn: mockUpdateColumn,
        deleteColumn: mockDeleteColumn,
      }
      return selector(state)
    })
  })

  it('renders column title', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('Test Column')).toBeInTheDocument()
  })

  it('renders all cards in the column', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('Card 1')).toBeInTheDocument()
    expect(screen.getByText('Card 2')).toBeInTheDocument()
  })

  it('renders empty column message when no cards', () => {
    render(
      <Column
        column={mockColumn}
        cards={[]}
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('Drop cards here or add new ones')).toBeInTheDocument()
  })

  it('renders edit and delete buttons', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByTitle('Edit column')).toBeInTheDocument()
    expect(screen.getByTitle('Delete column')).toBeInTheDocument()
  })

  it('opens modal when edit button is clicked', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Edit column'))
    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Edit Column')).toBeInTheDocument()
  })

  it('opens modal on double-clicking column title', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.doubleClick(screen.getByText('Test Column'))
    expect(screen.getByTestId('modal')).toBeInTheDocument()
  })

  it('calls updateColumn when modal save is clicked', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Edit column'))

    const input = screen.getByPlaceholderText('Column title')
    fireEvent.change(input, { target: { value: 'Updated Title' } })
    fireEvent.click(screen.getByText('Save'))

    expect(mockUpdateColumn).toHaveBeenCalledWith('col-1', 'Updated Title')
  })

  it('calls deleteColumn when delete is confirmed', () => {
    window.confirm = jest.fn(() => true)
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Delete column'))

    expect(window.confirm).toHaveBeenCalledWith('Delete column "Test Column" and all its cards?')
    expect(mockDeleteColumn).toHaveBeenCalledWith('col-1')
  })

  it('does not call deleteColumn when delete is cancelled', () => {
    window.confirm = jest.fn(() => false)
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Delete column'))

    expect(mockDeleteColumn).not.toHaveBeenCalled()
  })

  it('renders AddCardButton', () => {
    render(
      <Column
        column={mockColumn}
        cards={mockCards}
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('+ Add Card')).toBeInTheDocument()
  })
})
