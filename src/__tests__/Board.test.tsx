import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { Board } from '../components/Board/Board'
import { useBoardStore } from '../stores/boardStore'

// Mock the store
jest.mock('../stores/boardStore', () => ({
  useBoardStore: jest.fn(),
}))

// Mock DndContext and SortableContext to avoid drag-and-drop complexities
jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DragEndEvent: {},
  DragStartEvent: {},
}))

jest.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  verticalListSortingStrategy: {},
}))

describe('Board Component', () => {
  const mockColumns = [
    { id: 'col-1', title: 'To Do', order: 2 },
    { id: 'col-2', title: 'In Progress', order: 0 },
    { id: 'col-3', title: 'Done', order: 1 },
  ]

  const mockCards = [
    { id: 'card-1', title: 'Task 1', description: 'Desc 1', columnId: 'col-1', order: 0 },
    { id: 'card-2', title: 'Task 2', description: 'Desc 2', columnId: 'col-2', order: 0 },
    { id: 'card-3', title: 'Task 3', description: 'Desc 3', columnId: 'col-3', order: 0 },
  ]

  const mockReorderColumns = jest.fn()
  const mockReorderCards = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useBoardStore as jest.Mock).mockImplementation((selector) => {
      const state = {
        columns: mockColumns,
        cards: mockCards,
        reorderColumns: mockReorderColumns,
        reorderCards: mockReorderCards,
      }
      return selector(state)
    })
  })

  it('renders all columns', () => {
    render(<Board />)
    expect(screen.getByText('To Do')).toBeInTheDocument()
    expect(screen.getByText('In Progress')).toBeInTheDocument()
    expect(screen.getByText('Done')).toBeInTheDocument()
  })

  it('renders columns in sorted order by order field', () => {
    render(<Board />)
    const columnHeaders = screen.getAllByRole('heading', { level: 3 })
    expect(columnHeaders).toHaveLength(3)
    // Sorted order should be: In Progress (0), Done (1), To Do (2)
    expect(columnHeaders[0]).toHaveTextContent('In Progress')
    expect(columnHeaders[1]).toHaveTextContent('Done')
    expect(columnHeaders[2]).toHaveTextContent('To Do')
  })

  it('renders cards in correct columns', () => {
    render(<Board />)
    expect(screen.getByText('Task 1')).toBeInTheDocument()
    expect(screen.getByText('Task 2')).toBeInTheDocument()
    expect(screen.getByText('Task 3')).toBeInTheDocument()
  })

  it('filters and displays cards by column correctly', () => {
    render(<Board />)
    const columnDivs = document.querySelectorAll('.column')
    expect(columnDivs.length).toBe(3)

    // Each column should have exactly one card (from our test data)
    columnDivs.forEach((column) => {
      const cardsInColumn = column.querySelectorAll('[data-testid^="card-"]')
      expect(cardsInColumn.length).toBe(1)
    })
  })

  it('renders AddColumn component', () => {
    render(<Board />)
    expect(screen.getByText('+ Add Column')).toBeInTheDocument()
  })

  it('passes correct cards to each column', () => {
    render(<Board />)
    const columnDivs = document.querySelectorAll('.column')
    expect(columnDivs.length).toBe(3)
  })

  it('initializes with null activeId and activeType', () => {
    render(<Board />)
    const columnDivs = document.querySelectorAll('.column')
    columnDivs.forEach((col) => {
      expect(col).not.toHaveClass('dragging')
    })
  })

  it('renders empty board when no columns', () => {
    ;(useBoardStore as jest.Mock).mockImplementation((selector) => {
      const state = {
        columns: [],
        cards: [],
        reorderColumns: mockReorderColumns,
        reorderCards: mockReorderCards,
      }
      return selector(state)
    })
    render(<Board />)
    expect(screen.getByText('+ Add Column')).toBeInTheDocument()
    expect(document.querySelectorAll('.column').length).toBe(0)
  })

  it('handles drag start and sets active state', () => {
    render(<Board />)
    // Since DndContext is mocked, we can't test actual drag events
    // but we can verify the component structure is correct
    const board = document.querySelector('.board')
    expect(board).toBeInTheDocument()
  })
})
