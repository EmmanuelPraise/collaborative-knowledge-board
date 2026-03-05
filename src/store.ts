import { create } from 'zustand';
import { AppState, Board, Card, Column, ID, Workspace } from './types';

interface AppActions {
  // Domain Actions
  addBoard: (workspaceId: ID, board: Omit<Board, 'id' | 'workspaceId' | 'columnIds'>) => void;
  deleteBoard: (boardId: ID) => void;
  addColumn: (boardId: ID, column: Omit<Column, 'id' | 'boardId' | 'cardIds'>) => void;
  deleteColumn: (columnId: ID) => void;
  addCard: (columnId: ID, card: Omit<Card, 'id' | 'columnId'>) => void;
  updateCard: (cardId: ID, card: Partial<Omit<Card, 'id' | 'columnId'>>) => void;
  deleteCard: (cardId: ID) => void;
  moveCard: (cardId: ID, sourceColumnId: ID, targetColumnId: ID, newIndex: number) => void;

  // UI Actions
  setActiveWorkspace: (workspaceId: ID | null) => void;
  setActiveBoard: (boardId: ID | null) => void;
  setModalOpen: (modal: keyof AppState['ui']['modals'], value: any) => void;
}

type Store = AppState & AppActions;

const DEFAULT_WORKSPACE_ID = 'workspace-1';

const initialDomainState: AppState['domain'] = {
  workspaces: {
    [DEFAULT_WORKSPACE_ID]: {
      id: DEFAULT_WORKSPACE_ID,
      name: 'Default Workspace',
      boardIds: [],
    },
  },
  boards: {},
  columns: {},
  cards: {},
};

const initialUIState: AppState['ui'] = {
  activeWorkspaceId: DEFAULT_WORKSPACE_ID,
  activeBoardId: null,
  modals: {
    createBoard: false,
    createColumn: false,
    createCard: null,
    editCard: null,
  },
};

/**
 * Why this normalized structure is scalable for future real-time updates:
 * 
 * 1. O(1) Lookups: Accessing any entity (board, column, card) by ID is instant.
 * 2. Independent Updates: Modifying a card's title only updates `state.domain.cards[cardId]`.
 *    It doesn't require traversing and cloning a deeply nested tree, preventing unnecessary
 *    re-renders of parent components (like the column or board).
 * 3. Easy Conflict Resolution: In a real-time collaborative environment (e.g., WebSockets),
 *    incoming patches (like { type: 'UPDATE_CARD', id: '123', payload: { title: 'New' } })
 *    can be applied directly to the specific entity without worrying about the rest of the tree.
 * 4. Separation of Concerns: UI state (like which modal is open) is strictly separated from
 *    domain state. Toggling a modal doesn't touch the domain data, and vice versa.
 */
export const useStore = create<Store>((set) => ({
  domain: initialDomainState,
  ui: initialUIState,

  // --- Domain Actions ---
  addBoard: (workspaceId, boardData) =>
    set((state) => {
      const id = crypto.randomUUID();
      const newBoard: Board = { ...boardData, id, workspaceId, columnIds: [] };
      return {
        domain: {
          ...state.domain,
          boards: { ...state.domain.boards, [id]: newBoard },
          workspaces: {
            ...state.domain.workspaces,
            [workspaceId]: {
              ...state.domain.workspaces[workspaceId],
              boardIds: [...state.domain.workspaces[workspaceId].boardIds, id],
            },
          },
        },
      };
    }),

  deleteBoard: (boardId) =>
    set((state) => {
      const board = state.domain.boards[boardId];
      if (!board) return state;

      const newBoards = { ...state.domain.boards };
      delete newBoards[boardId];

      const workspace = state.domain.workspaces[board.workspaceId];
      const newWorkspace = {
        ...workspace,
        boardIds: workspace.boardIds.filter((id) => id !== boardId),
      };

      // Note: In a full implementation, we would also cascade delete columns and cards here.
      // For brevity and performance, we can leave them orphaned or implement a cleanup job,
      // but ideally we delete them. Let's do a simple cascade.
      const newColumns = { ...state.domain.columns };
      const newCards = { ...state.domain.cards };
      
      board.columnIds.forEach(colId => {
        const col = newColumns[colId];
        if (col) {
          col.cardIds.forEach(cardId => {
            delete newCards[cardId];
          });
          delete newColumns[colId];
        }
      });

      return {
        domain: {
          ...state.domain,
          boards: newBoards,
          workspaces: { ...state.domain.workspaces, [workspace.id]: newWorkspace },
          columns: newColumns,
          cards: newCards,
        },
        ui: {
          ...state.ui,
          activeBoardId: state.ui.activeBoardId === boardId ? null : state.ui.activeBoardId,
        }
      };
    }),

  addColumn: (boardId, columnData) =>
    set((state) => {
      const id = crypto.randomUUID();
      const newColumn: Column = { ...columnData, id, boardId, cardIds: [] };
      return {
        domain: {
          ...state.domain,
          columns: { ...state.domain.columns, [id]: newColumn },
          boards: {
            ...state.domain.boards,
            [boardId]: {
              ...state.domain.boards[boardId],
              columnIds: [...state.domain.boards[boardId].columnIds, id],
            },
          },
        },
      };
    }),

  deleteColumn: (columnId) =>
    set((state) => {
      const column = state.domain.columns[columnId];
      if (!column) return state;

      const newColumns = { ...state.domain.columns };
      delete newColumns[columnId];

      const board = state.domain.boards[column.boardId];
      const newBoard = {
        ...board,
        columnIds: board.columnIds.filter((id) => id !== columnId),
      };

      const newCards = { ...state.domain.cards };
      column.cardIds.forEach(cardId => {
        delete newCards[cardId];
      });

      return {
        domain: {
          ...state.domain,
          columns: newColumns,
          boards: { ...state.domain.boards, [board.id]: newBoard },
          cards: newCards,
        },
      };
    }),

  addCard: (columnId, cardData) =>
    set((state) => {
      const id = crypto.randomUUID();
      const newCard: Card = { ...cardData, id, columnId };
      return {
        domain: {
          ...state.domain,
          cards: { ...state.domain.cards, [id]: newCard },
          columns: {
            ...state.domain.columns,
            [columnId]: {
              ...state.domain.columns[columnId],
              cardIds: [...state.domain.columns[columnId].cardIds, id],
            },
          },
        },
      };
    }),

  updateCard: (cardId, cardData) =>
    set((state) => {
      const card = state.domain.cards[cardId];
      if (!card) return state;
      return {
        domain: {
          ...state.domain,
          cards: {
            ...state.domain.cards,
            [cardId]: { ...card, ...cardData },
          },
        },
      };
    }),

  deleteCard: (cardId) =>
    set((state) => {
      const card = state.domain.cards[cardId];
      if (!card) return state;

      const newCards = { ...state.domain.cards };
      delete newCards[cardId];

      const column = state.domain.columns[card.columnId];
      const newColumn = {
        ...column,
        cardIds: column.cardIds.filter((id) => id !== cardId),
      };

      return {
        domain: {
          ...state.domain,
          cards: newCards,
          columns: { ...state.domain.columns, [column.id]: newColumn },
        },
      };
    }),

  moveCard: (cardId, sourceColumnId, targetColumnId, newIndex) =>
    set((state) => {
      const sourceColumn = state.domain.columns[sourceColumnId];
      const targetColumn = state.domain.columns[targetColumnId];
      const card = state.domain.cards[cardId];

      if (!sourceColumn || !targetColumn || !card) return state;

      const newSourceCardIds = sourceColumn.cardIds.filter((id) => id !== cardId);
      const newTargetCardIds = sourceColumnId === targetColumnId ? [...newSourceCardIds] : [...targetColumn.cardIds];
      
      newTargetCardIds.splice(newIndex, 0, cardId);

      return {
        domain: {
          ...state.domain,
          cards: {
            ...state.domain.cards,
            [cardId]: { ...card, columnId: targetColumnId },
          },
          columns: {
            ...state.domain.columns,
            [sourceColumnId]: { ...sourceColumn, cardIds: newSourceCardIds },
            [targetColumnId]: { ...targetColumn, cardIds: newTargetCardIds },
          },
        },
      };
    }),

  // --- UI Actions ---
  setActiveWorkspace: (workspaceId) =>
    set((state) => ({ ui: { ...state.ui, activeWorkspaceId: workspaceId } })),
  
  setActiveBoard: (boardId) =>
    set((state) => ({ ui: { ...state.ui, activeBoardId: boardId } })),
  
  setModalOpen: (modal, value) =>
    set((state) => ({
      ui: {
        ...state.ui,
        modals: { ...state.ui.modals, [modal]: value },
      },
    })),
}));
