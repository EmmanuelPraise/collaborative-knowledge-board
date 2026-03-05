import React, { Suspense } from 'react';
import { useStore } from './store';
import { CreateBoardModal } from './components/CreateBoardModal';
import { Layout } from 'lucide-react';

// Lazy load the BoardList component
const BoardList = React.lazy(() => import('./components/BoardList'));

// Placeholder for BoardView (Step 4)
const BoardViewPlaceholder = () => {
  const activeBoardId = useStore((state) => state.ui.activeBoardId);
  const setActiveBoard = useStore((state) => state.setActiveBoard);
  
  return (
    <div className="p-8">
      <button 
        onClick={() => setActiveBoard(null)}
        className="mb-4 text-sm text-neutral-500 hover:text-black dark:hover:text-white underline"
      >
        &larr; Back to Dashboard
      </button>
      <h1 className="text-2xl font-bold">Board View (ID: {activeBoardId})</h1>
      <p className="text-neutral-500">Coming in Step 4...</p>
    </div>
  );
};

function App() {
  const activeBoardId = useStore((state) => state.ui.activeBoardId);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-black dark:text-white font-sans selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
      {/* Minimal Header */}
      <header className="sticky top-0 z-10 border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center">
          <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <Layout className="w-5 h-5" />
            <span>Minimalist Kanban</span>
          </div>
        </div>
      </header>

      <main>
        <Suspense fallback={<div className="p-8 text-center text-neutral-500">Loading...</div>}>
          {activeBoardId ? <BoardViewPlaceholder /> : <BoardList />}
        </Suspense>
      </main>

      <CreateBoardModal />
    </div>
  );
}

export default App;
