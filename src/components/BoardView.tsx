import React from 'react';
import { useStore } from '../store';
import { Column } from './Column';
import { CreateColumnModal } from './CreateColumnModal';
import { CreateCardModal } from './CreateCardModal';
import { EditCardModal } from './EditCardModal';
import { Button } from './Button';
import { ArrowLeft, Plus, Settings } from 'lucide-react';

const BoardView: React.FC = () => {
  const activeBoardId = useStore((state) => state.ui.activeBoardId);
  const setActiveBoard = useStore((state) => state.setActiveBoard);
  const setModalOpen = useStore((state) => state.setModalOpen);
  
  // Select only the board we need to prevent re-renders on unrelated changes
  const board = useStore((state) => 
    activeBoardId ? state.domain.boards[activeBoardId] : null
  );

  if (!board) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-white dark:bg-black">
      {/* Board Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black shrink-0">
        <div className="flex items-center gap-4">
          <Button 
            variant="secondary" 
            onClick={() => setActiveBoard(null)}
            className="px-2 border-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-black dark:text-white leading-tight">
              {board.title}
            </h1>
            {board.description && (
              <p className="text-xs text-neutral-500 truncate max-w-md">
                {board.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="secondary" 
            className="hidden sm:flex text-red-600 hover:bg-red-50 dark:hover:bg-red-950 border-transparent"
            onClick={() => {
              if (confirm('Are you sure you want to delete this board? This action cannot be undone.')) {
                useStore.getState().deleteBoard(board.id);
                setActiveBoard(null);
              }
            }}
          >
            <Settings className="w-4 h-4 mr-2" />
            Delete Board
          </Button>
        </div>
      </div>

      {/* Board Canvas (Horizontal Scroll) */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="h-full flex px-6 py-6 gap-6 min-w-max">
          {board.columnIds.map((columnId) => (
            <Column key={columnId} columnId={columnId} />
          ))}

          {/* Add Column Button */}
          <div className="w-80 shrink-0">
            <button
              onClick={() => setModalOpen('createColumn', true)}
              className="w-full h-12 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-black dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Column
            </button>
          </div>
        </div>
      </div>

      <CreateColumnModal />
      <CreateCardModal />
      <EditCardModal />
    </div>
  );
};

export default BoardView;
