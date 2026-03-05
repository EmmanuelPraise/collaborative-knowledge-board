import React, { useState } from 'react';
import { useStore } from '../store';
import { Modal } from './Modal';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Button } from './Button';

export const CreateCardModal: React.FC = () => {
  const columnId = useStore((state) => state.ui.modals.createCard);
  const setModalOpen = useStore((state) => state.setModalOpen);
  const addCard = useStore((state) => state.addCard);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');

  const isOpen = !!columnId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!columnId) return;

    addCard(columnId, {
      title,
      description,
      tags,
      dueDate: dueDate || null,
    });
    
    handleClose();
  };

  const handleClose = () => {
    setModalOpen('createCard', null);
    setTitle('');
    setDescription('');
    setTags([]);
    setTagInput('');
    setDueDate('');
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Card">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Card Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          required
          autoFocus
        />
        
        <Textarea
          label="Description (Markdown supported)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add details..."
          rows={4}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-black dark:text-white">Tags</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map(tag => (
              <span key={tag} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white border border-neutral-200 dark:border-neutral-700">
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="ml-1 text-neutral-500 hover:text-black dark:hover:text-white">
                  &times;
                </button>
              </span>
            ))}
          </div>
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="Type tag and press Enter"
          />
        </div>

        <Input
          type="date"
          label="Due Date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!title.trim()}>
            Add Card
          </Button>
        </div>
      </form>
    </Modal>
  );
};
