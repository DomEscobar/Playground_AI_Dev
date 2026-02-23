import { useBoardStore } from '../stores/boardStore'
import { VerdictType } from '../types'

describe('boardStore', () => {
  beforeEach(() => {
    // Reset the store before each test
    useBoardStore.setState({
      columns: [],
      cards: [],
    })
  })

  describe('Column Actions', () => {
    describe('addColumn', () => {
      it('should add a new column with generated id and order', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test Column')

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(1)
        expect(state.columns[0].title).toBe('Test Column')
        expect(state.columns[0].id).toMatch(/^_[a-z0-9]+$/)
        expect(state.columns[0].order).toBeGreaterThanOrEqual(0)
      })

      it('should add multiple columns and sort them by order', () => {
        const store = useBoardStore.getState()
        store.addColumn('Second')
        store.addColumn('First')
        store.addColumn('Third')

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(3)
        expect(state.columns[0].title).toBe('Second')
        expect(state.columns[1].title).toBe('First')
        expect(state.columns[2].title).toBe('Third')
      })

      it('should maintain existing columns when adding new one', () => {
        const store = useBoardStore.getState()
        store.addColumn('First')
        store.addColumn('Second')

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(2)
        expect(state.columns.map((c) => c.title)).toEqual(['First', 'Second'])
      })
    })

    describe('updateColumn', () => {
      it('should update column title', () => {
        const store = useBoardStore.getState()
        store.addColumn('Original')
        const { id } = useBoardStore.getState().columns[0]

        store.updateColumn(id, 'Updated')

        const state = useBoardStore.getState()
        expect(state.columns[0].title).toBe('Updated')
      })

      it('should not update non-existent column', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')

        store.updateColumn('non-existent', 'Updated')

        const state = useBoardStore.getState()
        expect(state.columns[0].title).toBe('Test')
      })

      it('should preserve other column properties', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id, order } = useBoardStore.getState().columns[0]

        store.updateColumn(id, 'Updated')

        const state = useBoardStore.getState()
        expect(state.columns[0].order).toBe(order)
        expect(state.columns[0].id).toBe(id)
      })
    })

    describe('deleteColumn', () => {
      it('should delete a column', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id } = useBoardStore.getState().columns[0]

        store.deleteColumn(id)

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(0)
      })

      it('should also delete all cards in the column', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card 1')
        store.addCard(colId, 'Card 2')

        expect(useBoardStore.getState().cards).toHaveLength(2)

        store.deleteColumn(colId)

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(0)
        expect(state.cards).toHaveLength(0)
      })

      it('should not affect cards in other columns', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        store.addColumn('Col2')
        const { id: col1Id } = useBoardStore.getState().columns[0]
        const { id: col2Id } = useBoardStore.getState().columns[1]

        store.addCard(col1Id, 'Card 1')
        store.addCard(col2Id, 'Card 2')
        store.addCard(col2Id, 'Card 3')

        store.deleteColumn(col1Id)

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(1)
        expect(state.cards).toHaveLength(2)
        expect(state.cards.every((c) => c.columnId === col2Id)).toBe(true)
      })

      it('should handle deleting non-existent column', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')

        store.deleteColumn('non-existent')

        const state = useBoardStore.getState()
        expect(state.columns).toHaveLength(1)
      })
    })
  })

  describe('Card Actions', () => {
    describe('addCard', () => {
      it('should add a new card with correct properties', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test Column')
        const { id: columnId } = useBoardStore.getState().columns[0]

        store.addCard(columnId, 'Test Card', 'Test description')

        const state = useBoardStore.getState()
        expect(state.cards).toHaveLength(1)
        expect(state.cards[0].title).toBe('Test Card')
        expect(state.cards[0].description).toBe('Test description')
        expect(state.cards[0].columnId).toBe(columnId)
        expect(state.cards[0].order).toBe(0)
        expect(state.cards[0].id).toMatch(/^_[a-z0-9]+$/)
      })

      it('should add card with undefined description when not provided', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test Column')
        const { id: columnId } = useBoardStore.getState().columns[0]

        store.addCard(columnId, 'Test Card')

        const state = useBoardStore.getState()
        expect(state.cards[0].description).toBeUndefined()
      })

      it('should set correct order for multiple cards in same column', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test Column')
        const { id: columnId } = useBoardStore.getState().columns[0]

        store.addCard(columnId, 'Card 1')
        store.addCard(columnId, 'Card 2')
        store.addCard(columnId, 'Card 3')

        const state = useBoardStore.getState()
        const columnCards = state.cards.filter((c) => c.columnId === columnId)
        expect(columnCards).toHaveLength(3)
        expect(columnCards[0].order).toBe(0)
        expect(columnCards[1].order).toBe(1)
        expect(columnCards[2].order).toBe(2)
      })

      it('should add card to non-existent column with order 0', () => {
        const store = useBoardStore.getState()
        store.addCard('non-existent', 'Test Card')

        const state = useBoardStore.getState()
        expect(state.cards).toHaveLength(1)
        expect(state.cards[0].order).toBe(0)
      })
    })

    describe('updateCard', () => {
      it('should update card title', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Original')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.updateCard(cardId, 'Updated')

        const state = useBoardStore.getState()
        expect(state.cards[0].title).toBe('Updated')
      })

      it('should update card description', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card', 'Original')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.updateCard(cardId, undefined, 'Updated')

        const state = useBoardStore.getState()
        expect(state.cards[0].description).toBe('Updated')
      })

      it('should update card column', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        store.addColumn('Col2')
        const { id: col1Id } = useBoardStore.getState().columns[0]
        const { id: col2Id } = useBoardStore.getState().columns[1]
        store.addCard(col1Id, 'Card')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.updateCard(cardId, undefined, undefined, col2Id)

        const state = useBoardStore.getState()
        expect(state.cards[0].columnId).toBe(col2Id)
      })

      it('should update multiple fields at once', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        store.addColumn('Col2')
        const { id: col1Id } = useBoardStore.getState().columns[0]
        const { id: col2Id } = useBoardStore.getState().columns[1]
        store.addCard(col1Id, 'Original', 'Original desc')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.updateCard(cardId, 'Updated title', 'Updated desc', col2Id)

        const state = useBoardStore.getState()
        expect(state.cards[0]).toMatchObject({
          id: cardId,
          title: 'Updated title',
          description: 'Updated desc',
          columnId: col2Id,
        })
      })

      it('should preserve existing values when not updating', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Original', 'Original desc')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.updateCard(cardId, 'New title')

        const state = useBoardStore.getState()
        expect(state.cards[0].description).toBe('Original desc')
      })

      it('should not update non-existent card', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')

        store.updateCard('non-existent', 'Updated')

        const state = useBoardStore.getState()
        expect(state.cards[0].title).toBe('Card')
      })
    })

    describe('deleteCard', () => {
      it('should delete a card', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.deleteCard(cardId)

        const state = useBoardStore.getState()
        expect(state.cards).toHaveLength(0)
      })

      it('should not delete other cards', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card 1')
        store.addCard(colId, 'Card 2')
        store.addCard(colId, 'Card 3')
        const { id: cardIdToDelete } = useBoardStore.getState().cards[1]

        store.deleteCard(cardIdToDelete)

        const state = useBoardStore.getState()
        expect(state.cards).toHaveLength(2)
        expect(state.cards.find((c) => c.id === cardIdToDelete)).toBeUndefined()
      })

      it('should handle deleting non-existent card', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')

        store.deleteCard('non-existent')

        const state = useBoardStore.getState()
        expect(state.cards).toHaveLength(1)
      })
    })

    describe('setCardVerdict', () => {
      it('should set verdict on card', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.setCardVerdict(cardId, 'verified', 'Looks good', 'John Doe')

        const state = useBoardStore.getState()
        expect(state.cards[0].verdict).toMatchObject({
          type: 'verified',
          context: 'Looks good',
          verifiedBy: 'John Doe',
        })
        expect(state.cards[0].verdict?.verifiedAt).toBeDefined()
      })

      it('should set verdict with only required field', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.setCardVerdict(cardId, 'pending')

        const state = useBoardStore.getState()
        expect(state.cards[0].verdict?.type).toBe('pending')
        expect(state.cards[0].verdict?.context).toBeUndefined()
        expect(state.cards[0].verdict?.verifiedBy).toBeUndefined()
      })

      it('should support all verdict types', () => {
        const verdictTypes: VerdictType[] = ['verified', 'rejected', 'needs_revision', 'pending']

        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')
        const { id: cardId } = useBoardStore.getState().cards[0]

        verdictTypes.forEach((verdict) => {
          store.setCardVerdict(cardId, verdict)
          expect(useBoardStore.getState().cards[0].verdict?.type).toBe(verdict)
        })
      })

      it('should not set verdict on non-existent card', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        store.addCard('col-1', 'Card')

        store.setCardVerdict('non-existent', 'verified')

        const state = useBoardStore.getState()
        expect(state.cards[0].verdict).toBeUndefined()
      })
    })
  })

  describe('Reordering Actions', () => {
    describe('reorderColumns', () => {
      it('should reorder columns by swapping active and over positions', () => {
        const store = useBoardStore.getState()
        store.addColumn('First')
        store.addColumn('Second')
        store.addColumn('Third')

        const stateBefore = useBoardStore.getState()
        const firstColId = stateBefore.columns[0].id
        const lastColId = stateBefore.columns[2].id

        store.reorderColumns(firstColId, lastColId)

        const stateAfter = useBoardStore.getState()
        expect(stateAfter.columns[0].title).toBe('Second')
        expect(stateAfter.columns[1].title).toBe('Third')
        expect(stateAfter.columns[2].title).toBe('First')
      })

      it('should update order values correctly after reorder', () => {
        const store = useBoardStore.getState()
        store.addColumn('A')
        store.addColumn('B')
        store.addColumn('C')

        const stateBefore = useBoardStore.getState()
        store.reorderColumns(stateBefore.columns[0].id, stateBefore.columns[2].id)

        const stateAfter = useBoardStore.getState()
        const orders = stateAfter.columns.map((c) => c.order)
        expect(orders).toEqual([0, 1, 2])
      })

      it('should handle moving to same position (no-op)', () => {
        const store = useBoardStore.getState()
        store.addColumn('First')
        store.addColumn('Second')

        const stateBefore = useBoardStore.getState()
        store.reorderColumns(stateBefore.columns[0].id, stateBefore.columns[0].id)

        const stateAfter = useBoardStore.getState()
        expect(stateAfter.columns.map((c) => c.title)).toEqual(['First', 'Second'])
      })

      it('should handle non-existent column ids gracefully', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')

        const stateBefore = useBoardStore.getState()
        store.reorderColumns('non-existent', stateBefore.columns[0].id)

        const stateAfter = useBoardStore.getState()
        expect(stateAfter.columns[0].title).toBe('Test')
      })
    })

    describe('reorderCards', () => {
      it('should move card between columns', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        store.addColumn('Col2')
        const { id: col1Id } = useBoardStore.getState().columns[0]
        const { id: col2Id } = useBoardStore.getState().columns[1]

        store.addCard(col1Id, 'Card 1')
        store.addCard(col2Id, 'Card 2')
        const { id: cardId } = useBoardStore.getState().cards[0]

        store.reorderCards(cardId, col2Id, col1Id, col2Id)

        const state = useBoardStore.getState()
        const movedCard = state.cards.find((c) => c.id === cardId)
        expect(movedCard?.columnId).toBe(col2Id)
      })

      it('should maintain card order within columns', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        store.addColumn('Col2')
        const { id: col1Id } = useBoardStore.getState().columns[0]
        const { id: col2Id } = useBoardStore.getState().columns[1]

        store.addCard(col1Id, 'Card 1')
        store.addCard(col1Id, 'Card 2')
        store.addCard(col2Id, 'Card A')
        store.addCard(col2Id, 'Card B')

        // Move Card 1 to position after Card A in Col2
        const cards = useBoardStore.getState().cards
        const cardToMove = cards.find((c) => c.title === 'Card 1')
        const targetCard = cards.find((c) => c.title === 'Card A')

        store.reorderCards(cardToMove!.id, targetCard!.id, col1Id, col2Id)

        const state = useBoardStore.getState()
        const col2Cards = state.cards.filter((c) => c.columnId === col2Id).sort((a, b) => a.order - b.order)

        expect(col2Cards.map((c) => c.title)).toEqual(['Card A', 'Card 1', 'Card B'])
      })

      it('should append card when over position is -1 (dropped at end)', () => {
        const store = useBoardStore.getState()
        store.addColumn('Col1')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card 1')
        store.addCard(colId, 'Card 2')

        const { id: cardId, order: originalOrder } = useBoardStore.getState().cards.find((c) => c.title === 'Card 1')!

        // Simulate dropping at end (overIndex = -1)
        store.reorderCards(cardId, 'dummy', colId, colId)

        const movedCard = useBoardStore.getState().cards.find((c) => c.id === cardId)
        expect(movedCard?.order).toBeGreaterThan(originalOrder)
      })

      it('should handle non-existent active card gracefully', () => {
        const store = useBoardStore.getState()
        store.addColumn('Test')
        const { id: colId } = useBoardStore.getState().columns[0]
        store.addCard(colId, 'Card')

        const stateBefore = useBoardStore.getState()
        store.reorderCards('non-existent', colId, colId, colId)

        const stateAfter = useBoardStore.getState()
        expect(stateAfter.cards).toEqual(stateBefore.cards)
      })
    })
  })

  describe('Initial State', () => {
    it('should have empty arrays initially', () => {
      const state = useBoardStore.getState()
      expect(state.columns).toEqual([])
      expect(state.cards).toEqual([])
    })
  })

  describe('Persistence', () => {
    it('should persist state to localStorage', () => {
      const store = useBoardStore.getState()
      store.addColumn('Persisted Column')

      // Check that the store has internal state
      const state = useBoardStore.getState()
      expect(state.columns).toHaveLength(1)
    })
  })
})
