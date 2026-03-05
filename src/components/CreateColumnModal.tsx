import React, { useState } from 'react';
import { useStore } from '../store';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';

export const CreateColumnModal: React.FC = () => {
  const isOpen = useStore((state) => state.ui.modals.createColumn);
  const setModalOpen = useStore((state) => state.setModalOpen);
  const addColumn = useStore((state) => state.addColumn);
  const activeBoardId = useStore((state) => state.ui.activeBoardId);

  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBoardId) return;

    addColumn(activeBoardId, {
      title,
    });
    
    setTitle('');
    setModalOpen('createColumn', false);
  };

  const handleClose = () => {
    setModalOpen('createColumn', false);
    setTitle('');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Column">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Column Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., To Do, In Progress"
          required
          autoFocus
        />
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!title.trim()}>
            Add Column
          </Button>
        </div>
      </form>
    </Modal>
  );
};
