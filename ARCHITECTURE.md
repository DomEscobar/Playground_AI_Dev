# Kanban Board - Architecture Documentation

## Tech Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript 5.2
- **Build Tool**: Vite 5.0
- **State Management**: Zustand 4.4 with persist middleware
- **Drag & Drop**: @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities
- **Testing**: Jest 29, React Testing Library 14
- **Linting**: ESLint with React plugins

## Project Structure

```
src/
├── components/
│   ├── Board/
│   │   ├── Board.tsx              # Main board container
│   │   ├── Column/
│   │   │   └── Column.tsx         # Individual column component
│   │   ├── Card/
│   │   │   └── Card.tsx           # Card component
│   │   ├── AddColumn/
│   │   │   └── AddColumn.tsx      # Inline column add button
│   │   ├── AddCard/
│   │   │   └── AddCard.tsx        # Inline card add form
│   │   ├── AddCardButton/
│   │   │   └── AddCardButton.tsx  # Button to trigger card addition
│   │   └── ColumnManager/
│   │       ├── ColumnManager.tsx  # Column management modal
│   │       └── ColumnManager.css  # Column manager styles
│   └── Common/
│       ├── InlineEdit.tsx         # Reusable inline edit component
│       └── Modal.tsx              # Reusable modal component
├── stores/
│   └── boardStore.ts              # Zustand store with persist middleware
├── types/
│   └── index.ts                   # TypeScript interfaces (Column, Card, VerdictType)
├── __tests__/
│   ├── boardStore.test.ts
│   ├── Board.test.tsx
│   ├── Column.test.tsx
│   ├── Card.test.tsx
│   └── AddCardButton.test.tsx
├── App.tsx
└── main.tsx

backend/                             # Separate backend service
frontend/                            # Standalone frontend configuration
```

## Component Architecture

### Board Component

The `Board` component serves as the top-level container for the kanban board:

- Holds state for drag-and-drop operations (`activeId`, `activeType`)
- Manages modal visibility for `ColumnManager`
- Fetches sorted columns and cards from the store
- Provides drag-and-drop context via `DndContext`
- Renders:
  - Toolbar with "Manage Columns" button
  - `SortableContext` wrapping all columns
  - `Column` components for each column
  - `AddColumn` component at the end
  - `Modal` containing `ColumnManager` when active

### Column Component

The `Column` component represents an individual column:

- Receives `column` object (id, title, order) and filtered `cards` as props
- Uses `useSortable` hook for drag-and-drop reordering
- Displays column title using `InlineEdit` for inline editing
- Provides edit and delete buttons that open a modal
- Renders cards using `SortableContext` for vertical list sorting
- Shows empty state message when no cards exist
- Contains `AddCardButton` at the bottom
- Uses `Modal` for edit/delete confirmation

### Card Component

The `Card` component displays individual cards:

- Draggable within columns using `useSortable`
- Shows title, description, and verdict badge if set
- Provides edit and delete actions
- Supports visual feedback during drag operations

### ColumnManager Component

The `ColumnManager` provides a separate UI for managing columns:

- Displays list of all columns sorted by order
- Each column item shows title and delete button (×)
- Includes toggle-able form to add new columns
- Delete shows confirmation dialog
- Uses local state for form input and visibility
- Styled with responsive CSS

### AddColumn Component

The `AddColumn` component enables inline column creation on the board:

- Renders as a clickable "+ Add Column" button when not adding
- Expands to show input form when clicked
- Integrates with `useSortable` to be draggable in column ordering
- Creates new column with `Date.now()` for order placement
- Supports keyboard shortcuts (Enter to add, Escape to cancel)

## State Management (boardStore.ts)

The Zustand store encapsulates all application state:

### Data Models

```typescript
interface Column {
  id: string
  title: string
  order: number
}

interface Card {
  id: string
  title: string
  description?: string
  columnId: string
  order: number
  verdict?: VerdictType
}

type VerdictType = 'approved' | 'rejected' | 'pending' | 'review'
```

### Actions

- **Column Actions**: `addColumn`, `updateColumn`, `deleteColumn`
- **Card Actions**: `addCard`, `updateCard`, `deleteCard`, `setCardVerdict`
- **Reordering**: `reorderColumns`, `reorderCards`

### Persistence

Uses Zustand's `persist` middleware with storage key `'kanban-board-storage'` to save state to localStorage automatically.

### Implementation Notes

- Column order is managed via the `order` field (number). Columns are sorted by `order` when displayed.
- New columns get `order: Date.now()` to place them at the end.
- Card order within a column is managed by the `order` field. New cards get `maxOrder + 1`.
- Deleting a column also deletes all cards in that column (cascade delete).
- Drag-and-drop reordering updates `order` values for all affected items.

## Drag-and-Drop Flow

1. `DragStartEvent`: Set `activeId` and `activeType` in Board state
2. `DragEndEvent`: Determine source and target based on `activeType`
   - If columns: call `reorderColumns(activeId, overId)`
   - If cards: find target column and call `reorderCards(activeId, overId, sourceColumnId, targetColumnId)`
3. Reset `activeId` and `activeType` after reordering

### Dnd-Kit Configuration

- Use `verticalListSortingStrategy` for cards within columns
- Columns use the default sorting strategy (horizontal)
- All sortable items provide unique `id` and `data.type` ('column' or 'card')
- `SortableContext` wraps lists with `items` array of IDs

## Styling Conventions

- **CSS Modules**: Each component folder may contain a `.css` file (e.g., `ColumnManager.css`)
- **BEM-like Class Names**: Use hyphenated names, e.g., `column-manager`, `column-manager-item`, `column-manager-delete`
- **Responsive Design**: Include media queries for mobile breakpoints (768px, 480px)
- **Hover States**: Provide visual feedback on interactive elements
- **Transitions**: Use `transition` for smooth interactions
- **Colors**: Primary purple/blue gradient (`#667eea` to `#764ba2`), neutrals from Tailwind palette

## Code Conventions

- **TypeScript**: Strict typing, explicit return types for functions, interfaces for props
- **Imports**: Use relative paths from `src/` root; organize as: React, third-party, local
- **Component Naming**: PascalCase for components (`ColumnManager`, `AddCardButton`)
- **File Naming**: Match component name (e.g., `ColumnManager.tsx`)
- **Hooks Order**: `useState`/`useCallback` at top, custom hooks after
- **Event Handlers**: Use `useCallback` for handlers passed to children
- **Conditional Rendering**: Use && or ternary expressions; avoid duplication

## Testing Strategy

- **Unit Tests**: Store actions with `boardStore.test.ts`
- **Component Tests**: Render tests with React Testing Library
- **Accessibility**: Use `getByRole`, `getByText` queries; check ARIA attributes
- **User Interaction**: Simulate clicks, keyboard events with `fireEvent` or `userEvent`
- **Mocking**: Use `jest.mock()` for localStorage when testing persist middleware

## Performance Considerations

- Use `React.memo` for components that don't need frequent re-renders (potential optimization)
- Memoize callbacks with `useCallback` when passing to child components
- Memoize derived data (e.g., `sortedColumns`, filtered cards) using `useMemo` or computed in render
- Consider code splitting with `React.lazy()` for non-critical components (ColumnManager, Modal)

## Known Technical Debt

- Bloat warnings from `@babel/parser` in node_modules (investigate tree-shaking)
- Store updates could use Immer for more readable immutable updates
- Form validation is minimal (only trim check)
- No loading states for async operations (not yet needed)
- URL routing not implemented (single-page app only)

## Future Roadmap (from PM Plan)

See `tasks/pm-kanban-plan.md` for comprehensive feature enhancements including search, labels, due dates, collaboration, backend integration, accessibility, and more.
