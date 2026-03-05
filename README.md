# Collaborative Knowledge Board - Stage 1 Submission

## 1. Project Overview & Quick Start

This is a high-performance, Collaborative Knowledge Board application built to demonstrate strict engineering discipline. It features a custom-built, accessible UI system without reliance on third-party component libraries. The application uses a normalized state architecture to ensure scalability and rendering performance.

### Tech Stack
- **Core:** React 19 (Vite), TypeScript
- **Styling:** Tailwind CSS (v4)
- **State Management:** Zustand
- **Icons:** Lucide React

### Quick Start

To run the application locally:

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## 2. Folder Structure

The project follows a strict separation of concerns, distinguishing between generic UI primitives, domain-specific components, and state logic.

```
src/
├── components/
│   ├── UI Primitives/      # Generic, reusable, accessible components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx       # Includes focus trap & keyboard handling
│   │   └── Textarea.tsx
│   │
│   └── Domain/             # Business logic components
│       ├── BoardList.tsx
│       ├── BoardView.tsx
│       ├── Column.tsx
│       ├── CreateBoardModal.tsx
│       ├── CreateCardModal.tsx
│       ├── CreateColumnModal.tsx
│       └── EditCardModal.tsx
│
├── store.ts                # Zustand store with normalized logic
├── types.ts                # Shared TypeScript interfaces
├── App.tsx                 # Main shell with routing logic
└── main.tsx                # Entry point
```

---

## 3. State Architecture & Reasoning

The application uses a **Normalized State Shape** (similar to a relational database) rather than a deeply nested object tree.

### State Diagram

```
Store
├── Domain (Data)
│   ├── Workspaces: { 
│   │     "w-1": { id: "w-1", boardIds: ["b-1", "b-2"] } 
│   │   }
│   ├── Boards: { 
│   │     "b-1": { id: "b-1", columnIds: ["c-1", "c-2"] } 
│   │   }
│   ├── Columns: { 
│   │     "c-1": { id: "c-1", cardIds: ["card-A"] } 
│   │   }
│   └── Cards: { 
│   │     "card-A": { id: "card-A", title: "Task 1", tags: ["dev"] } 
│   │   }
│
└── UI (View State)
    ├── ActiveWorkspaceId: "w-1"
    ├── ActiveBoardId: "b-1"
    └── Modals: { 
          createCard: "c-1",  // Stores ID of column triggering the modal
          editCard: null 
        }
```

### Why Normalization?
1.  **O(1) Updates:** Modifying a card (e.g., changing a tag) only requires updating `state.domain.cards[id]`. In a nested structure, we would need to traverse `Workspace -> Board -> Column -> Card` and clone every parent object, causing massive unnecessary re-renders.
2.  **Flat Hierarchy:** Prevents "prop drilling" hell. Components like `CardItem` simply take an `id` prop and select their own data from the store.
3.  **Real-Time Readiness:** This structure is identical to how CRDTs (Conflict-free Replicated Data Types) or WebSocket patches work. Receiving a `{ type: "UPDATE_CARD", id: "123", patch: {...} }` event is trivial to apply.

### UI vs. Domain Separation
UI state (which modal is open, which tab is active) is kept strictly separate from Domain state (the actual data). This means opening a modal does not "dirty" the board data, and receiving a background data update does not reset UI state (like scroll position or form inputs).

---

## 4. Performance Strategy

Rendering performance is critical for a drag-and-drop interface (planned for Stage 2) and large lists.

1.  **Atomic State Selection:**
    Components do not subscribe to the whole store.
    *   *Bad:* `const { cards } = useStore(state => state.domain)`
    *   *Good:* `const card = useStore(state => state.domain.cards[id])`
    This ensures `CardItem` only re-renders if *its specific data* changes.

2.  **React.memo & Component Isolation:**
    *   `Column` and `CardItem` are memoized.
    *   Parent components pass only `ID`s, not objects. This keeps props stable (strings are primitives) and prevents referential equality checks from failing unnecessarily.

3.  **Code Splitting:**
    *   `BoardList` and `BoardView` are lazy-loaded using `React.lazy` and `Suspense`.
    *   This ensures the heavy board logic is not downloaded until the user actually enters a board, keeping the initial bundle size small (FCP optimization).

---

## 5. Key Engineering Decisions & Accessibility (A11y)

### Design System: "Raw Tool" Aesthetic
The UI uses a strict **Monochrome (Black & White)** palette via Tailwind CSS.
*   **Why?** To force focus on layout, spacing, and typography (Inter/Sans) rather than hiding poor UX behind colorful gradients.
*   **System Theme:** Automatically respects `prefers-color-scheme: dark`. All colors are defined as semantic pairs (e.g., `bg-white dark:bg-black`, `border-neutral-200 dark:border-neutral-800`).

### Accessibility Discipline
1.  **Semantic HTML:** Buttons are `<button>`, inputs are `<input>`, headings follow `h1` -> `h2` hierarchy.
2.  **Focus Management:**
    *   **Modals:** When a modal opens, focus is trapped inside it. When it closes, focus returns to the trigger element.
    *   **Keyboard Nav:** `Escape` closes modals. `Tab` cycles through interactive elements.
3.  **Aria Labels:** Interactive elements that rely on icons (like "Delete Column") include `aria-label` attributes for screen readers.
