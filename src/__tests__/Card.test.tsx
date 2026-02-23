import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { Card } from '../components/Board/Card/Card'
import { useBoardStore } from '../stores/boardStore'
import { Card as CardType, VerdictType } from '../types'

// Mock the store
jest.mock('../stores/boardStore', () => ({
  useBoardStore: jest.fn(),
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

describe('Card Component', () => {
  const mockCard: CardType = {
    id: 'card-1',
    title: 'Test Card',
    description: 'Test description',
    columnId: 'col-1',
    order: 0,
  }

  const mockUpdateCard = jest.fn()
  const mockDeleteCard = jest.fn()
  const mockSetCardVerdict = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useBoardStore as jest.Mock).mockImplementation((selector) => {
      const state = {
        updateCard: mockUpdateCard,
        deleteCard: mockDeleteCard,
        setCardVerdict: mockSetCardVerdict,
      }
      return selector(state)
    })
  })

  it('renders card title', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('Test Card')).toBeInTheDocument()
  })

  it('renders card description when provided', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('Test description')).toBeInTheDocument()
  })

  it('does not render description when not provided', () => {
    const cardWithoutDesc = { ...mockCard, description: undefined }
    render(
      <Card
        card={cardWithoutDesc}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.queryByText('Test description')).not.toBeInTheDocument()
  })

  it('renders edit and delete buttons', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByTitle('Edit card')).toBeInTheDocument()
    expect(screen.getByTitle('Delete card')).toBeInTheDocument()
  })

  it('renders verify button when no verdict', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('✓ Verify')).toBeInTheDocument()
  })

  it('renders verdict when card has one', () => {
    const cardWithVerdict: CardType = {
      ...mockCard,
      verdict: {
        type: 'verified' as VerdictType,
        context: 'Looks good',
        verifiedBy: 'John Doe',
        verifiedAt: '2024-01-01T00:00:00.000Z',
      },
    }
    render(
      <Card
        card={cardWithVerdict}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    expect(screen.getByText('verified')).toBeInTheDocument()
    expect(screen.getByText('Looks good')).toBeInTheDocument()
    expect(screen.getByText(/John Doe/)).toBeInTheDocument()
  })

  it('opens modal when edit button is clicked', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Edit card'))
    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Edit Card')).toBeInTheDocument()
  })

  it('opens modal when verify button is clicked', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByText('✓ Verify'))
    expect(screen.getByTestId('modal')).toBeInTheDocument()
  })

  it('calls updateCard and setCardVerdict when modal save is clicked', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Edit card'))

    // Update title
    const titleInput = screen.getByPlaceholderText('Card title')
    fireEvent.change(titleInput, { target: { value: 'Updated Card' } })

    // Update description
    const descInput = screen.getByPlaceholderText('Add description (optional)')
    fireEvent.change(descInput, { target: { value: 'Updated description' } })

    // Set verdict
    const verdictSelect = screen.getByRole('combobox')
    fireEvent.change(verdictSelect, { target: { value: 'verified' } })

    // Add context
    const contextInput = screen.getByPlaceholderText('Add context or notes')
    fireEvent.change(contextInput, { target: { value: 'Verified context' } })

    // Add verifier
    const verifierInput = screen.getByPlaceholderText('Verifier name')
    fireEvent.change(verifierInput, { target: { value: 'Jane Smith' } })

    fireEvent.click(screen.getByText('Save'))

    expect(mockUpdateCard).toHaveBeenCalledWith('card-1', 'Updated Card', 'Updated description', undefined)
    expect(mockSetCardVerdict).toHaveBeenCalledWith('card-1', 'verified', 'Verified context', 'Jane Smith')
  })

  it('calls deleteCard when delete is confirmed', () => {
    window.confirm = jest.fn(() => true)
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Delete card'))

    expect(window.confirm).toHaveBeenCalledWith('Delete this card?')
    expect(mockDeleteCard).toHaveBeenCalledWith('card-1')
  })

  it('does not call deleteCard when delete is cancelled', () => {
    window.confirm = jest.fn(() => false)
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Delete card'))

    expect(mockDeleteCard).not.toHaveBeenCalled()
  })

  it('renders verdict options in modal', () => {
    render(
      <Card
        card={mockCard}
        columnId="col-1"
        activeId={null}
        activeType={null}
      />
    )
    fireEvent.click(screen.getByTitle('Edit card'))

    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByText('Pending')).toBeInTheDocument()
    expect(screen.getByText('Verified')).toBeInTheDocument()
    expect(screen.getByText('Needs Revision')).toBeInTheDocument()
    expect(screen.getByText('Rejected')).toBeInTheDocument()
  })
})
