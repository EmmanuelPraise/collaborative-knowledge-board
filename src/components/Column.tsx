import React from 'react';
import { useStore } from '../store';
import { ID } from '../types';
import { MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { Button } from './Button';

interface ColumnProps {
  columnId: ID;
}

// Memoized Column component to prevent re-renders when other columns change
export const Column = React.memo(({ columnId }: ColumnProps) => {
  const column = useStore((state) => state.domain.columns[columnId]);
  const deleteColumn = useStore((state) => state.deleteColumn);
  const setModalOpen = useStore((state) => state.setModalOpen);
  
  // We'll implement card rendering in Step 5
  const cardIds = column?.cardIds || [];
  const cards = useStore((state) => 
    cardIds.map(id => state.domain.cards[id]).filter(Boolean)
  );

  if (!column) return null;

  return (
    <div className="shrink-0 w-80 flex flex-col max-h-full bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
      {/* Column Header */}
      <div className="p-3 flex items-center justify-between group">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm text-black dark:text-white px-1">
            {column.title}
          </h3>
          <span className="text-xs text-neutral-500 font-mono bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
            {cardIds.length}
          </span>
        </div>
        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => {
              if (confirm('Delete this column and all its cards?')) {
                deleteColumn(columnId);
              }
            }}
            className="p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded"
            aria-label="Delete column"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cards Container (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-0">
        {cards.length === 0 ? (
          <div className="h-24 flex items-center justify-center border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg m-1">
            <span className="text-xs text-neutral-400">No cards yet</span>
          </div>
        ) : (
          cards.map((card) => (
            <div 
              key={card.id}
              className="p-3 bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-sm hover:border-black dark:hover:border-white transition-colors cursor-pointer group"
              onClick={() => setModalOpen('editCard', card.id)}
            >
              <h4 className="text-sm font-medium text-black dark:text-white mb-1">
                {card.title}
              </h4>
              {card.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {card.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 rounded border border-neutral-200 dark:border-neutral-800">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Column Footer (Add Card) */}
      <div className="p-2 border-t border-neutral-200 dark:border-neutral-800">
        <Button 
          variant="secondary" 
          className="w-full justify-start text-neutral-500 hover:text-black dark:hover:text-white border-transparent hover:bg-neutral-200 dark:hover:bg-neutral-800"
          onClick={() => setModalOpen('createCard', columnId)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Card
        </Button>
      </div>
    </div>
  );
});

Column.displayName = 'Column';
