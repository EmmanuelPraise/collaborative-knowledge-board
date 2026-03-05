import React, { useState } from 'react';
import { useStore } from '../store';
import { Button } from './Button';
import { Plus, Trash2, Calendar } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';
import { ID } from '../types';

const BoardList: React.FC = () => {
  const activeWorkspaceId = useStore((state) => state.ui.activeWorkspaceId);
  const workspaces = useStore((state) => state.domain.workspaces);
  const boards = useStore((state) => state.domain.boards);
  const setModalOpen = useStore((state) => state.setModalOpen);
  const setActiveBoard = useStore((state) => state.setActiveBoard);
  const deleteBoard = useStore((state) => state.deleteBoard);

  const [deleteBoardId, setDeleteBoardId] = useState<ID | null>(null);

  if (!activeWorkspaceId) return null;

  const workspace = workspaces[activeWorkspaceId];
  const workspaceBoards = workspace.boardIds.map((id) => boards[id]).filter(Boolean);

  const handleDeleteBoard = () => {
    if (deleteBoardId) {
      deleteBoard(deleteBoardId);
      setDeleteBoardId(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-black dark:text-white tracking-tight">
            {workspace.name}
          </h1>
          <p className="text-neutral-500 mt-1">Select a board to start working</p>
        </div>
        <Button onClick={() => setModalOpen('createBoard', true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Board
        </Button>
      </div>

      {workspaceBoards.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
          <p className="text-neutral-500 mb-4">No boards found in this workspace.</p>
          <Button variant="secondary" onClick={() => setModalOpen('createBoard', true)}>
            Create your first board
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspaceBoards.map((board) => (
            <div
              key={board.id}
              onClick={() => setActiveBoard(board.id)}
              className="group relative flex flex-col p-6 bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-all cursor-pointer rounded-xl shadow-sm hover:shadow-md h-48"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-semibold text-black dark:text-white truncate pr-8">
                  {board.title}
                </h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteBoardId(board.id);
                  }}
                  className="absolute top-6 right-6 p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                  aria-label="Delete board"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <p className="text-neutral-500 text-sm line-clamp-2 mb-auto">
                {board.description || 'No description'}
              </p>

              <div className="flex items-center text-xs text-neutral-400 mt-4">
                <Calendar className="w-3 h-3 mr-1.5" />
                {new Date(board.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteBoardId}
        onClose={() => setDeleteBoardId(null)}
        onConfirm={handleDeleteBoard}
        title="Delete Board"
        message="Are you sure you want to delete this board? All columns and cards within it will be permanently removed."
        confirmText="Delete Board"
        variant="danger"
      />
    </div>
  );
};

export default BoardList;
