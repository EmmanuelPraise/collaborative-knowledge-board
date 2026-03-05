import React, { useState } from 'react';
import { useStore } from '../store';
import { Modal } from './Modal';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Button } from './Button';

export const CreateBoardModal: React.FC = () => {
  const isOpen = useStore((state) => state.ui.modals.createBoard);
  const setModalOpen = useStore((state) => state.setModalOpen);
  const addBoard = useStore((state) => state.addBoard);
  const activeWorkspaceId = useStore((state) => state.ui.activeWorkspaceId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspaceId) return;

    addBoard(activeWorkspaceId, {
      title,
      description,
      createdAt: new Date().toISOString(),
    });
    
    setTitle('');
    setDescription('');
    setModalOpen('createBoard', false);
  };

  const handleClose = () => {
    setModalOpen('createBoard', false);
    setTitle('');
    setDescription('');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Board">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Board Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Product Roadmap"
          required
          autoFocus
        />
        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this board for?"
        />
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!title.trim()}>
            Create Board
          </Button>
        </div>
      </form>
    </Modal>
  );
};
