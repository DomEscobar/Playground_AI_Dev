import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { AddCardButton } from '../components/Board/AddCardButton/AddCardButton'
import { useBoardStore } from '../stores/boardStore'

// Mock the store
jest.mock('../stores/boardStore', () => ({
  useBoardStore: jest.fn(),
}))

describe('AddCardButton Component', () => {
  const mockAddCard = jest.fn()
  const mockOnAdded = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useBoardStore as jest.Mock).mockImplementation((selector) => {
      const state = {
        addCard: mockAddCard,
      }
      return selector(state)
    })
  })

  it('renders add card button', () => {
    render(<AddCardButton columnId="col-1" />)
    expect(screen.getByText('+ Add Card')).toBeInTheDocument()
  })

  it('shows form when button is clicked', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))
    expect(screen.getByPlaceholderText('Card title')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Description (optional)')).toBeInTheDocument()
    expect(screen.getByText('Add')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('calls addCard when form is submitted with title', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.click(screen.getByText('Add'))

    expect(mockAddCard).toHaveBeenCalledWith('col-1', 'New Card', undefined)
  })

  it('calls addCard with description when provided', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    const descInput = screen.getByPlaceholderText('Description (optional)')

    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.change(descInput, { target: { value: 'Card description' } })
    fireEvent.click(screen.getByText('Add'))

    expect(mockAddCard).toHaveBeenCalledWith('col-1', 'New Card', 'Card description')
  })

  it('does not call addCard when title is empty', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))
    fireEvent.click(screen.getByText('Add'))

    expect(mockAddCard).not.toHaveBeenCalled()
  })

  it('does not call addCard when title is only whitespace', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: '   ' } })
    fireEvent.click(screen.getByText('Add'))

    expect(mockAddCard).not.toHaveBeenCalled()
  })

  it('resets form and hides it after successful add', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.click(screen.getByText('Add'))

    expect(screen.queryByPlaceholderText('Card title')).not.toBeInTheDocument()
    expect(screen.getByText('+ Add Card')).toBeInTheDocument()
  })

  it('calls onAdded callback when card is added', () => {
    render(<AddCardButton columnId="col-1" onAdded={mockOnAdded} />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.click(screen.getByText('Add'))

    expect(mockOnAdded).toHaveBeenCalled()
  })

  it('cancels form and resets when cancel button is clicked', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.click(screen.getByText('Cancel'))

    expect(screen.queryByPlaceholderText('Card title')).not.toBeInTheDocument()
    expect(screen.getByText('+ Add Card')).toBeInTheDocument()
  })

  it('submits form on Enter key press', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.keyDown(titleInput, { key: 'Enter' })

    expect(mockAddCard).toHaveBeenCalledWith('col-1', 'New Card', undefined)
  })

  it('renders without columnId when onAdd callback is provided', () => {
    const { rerender } = render(<AddCardButton onAdd={jest.fn()} />)
    fireEvent.click(screen.getByText('+ Add Card'))
    expect(screen.getByPlaceholderText('Card title')).toBeInTheDocument()

    rerender(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))
    expect(mockAddCard).toHaveBeenCalled()
  })

  it('calls onAdd callback when provided instead of store', () => {
    const mockOnAdd = jest.fn()
    render(<AddCardButton onAdd={mockOnAdd} />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'New Card' } })
    fireEvent.click(screen.getByText('Add'))

    expect(mockOnAdd).toHaveBeenCalledWith('New Card', undefined)
    expect(mockAddCard).not.toHaveBeenCalled()
  })

  it('focuses title input automatically when form opens', () => {
    render(<AddCardButton columnId="col-1" />)
    fireEvent.click(screen.getByText('+ Add Card'))

    const titleInput = screen.getByPlaceholderText('Card title')
    expect(titleInput).toHaveFocus()
  })
})
