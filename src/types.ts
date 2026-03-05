export type ID = string;

export interface Workspace {
  id: ID;
  name: string;
  boardIds: ID[];
}

export interface Board {
  id: ID;
  workspaceId: ID;
  title: string;
  description: string;
  createdAt: string;
  columnIds: ID[];
}

export interface Column {
  id: ID;
  boardId: ID;
  title: string;
  cardIds: ID[];
}

export interface Card {
  id: ID;
  columnId: ID;
  title: string;
  description: string;
  tags: string[];
  dueDate: string | null;
}

export interface DomainState {
  workspaces: Record<ID, Workspace>;
  boards: Record<ID, Board>;
  columns: Record<ID, Column>;
  cards: Record<ID, Card>;
}

export interface UIState {
  activeWorkspaceId: ID | null;
  activeBoardId: ID | null;
  modals: {
    createBoard: boolean;
    createColumn: boolean;
    createCard: ID | null; // columnId if open, null otherwise
    editCard: ID | null; // cardId if open, null otherwise
  };
}

export interface AppState {
  domain: DomainState;
  ui: UIState;
}
