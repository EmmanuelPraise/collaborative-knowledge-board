import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Modal } from './Modal';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Button } from './Button';
import { Trash2 } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

// Simple Markdown Parser
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return null;

  // Very basic parser for bold, italic, lists, and links
  const html = content
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold mt-2 mb-1">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-3 mb-2">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
    .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*)\*/gim, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">$1</a>')
    .replace(/^\s*-\s+(.*)/gim, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n/gim, '<br />');

  return <div className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
};

export const EditCardModal: React.FC = () => {
  const cardId = useStore((state) => state.ui.modals.editCard);
  const setModalOpen = useStore((state) => state.setModalOpen);
  const updateCard = useStore((state) => state.updateCard);
  const deleteCard = useStore((state) => state.deleteCard);
  
  // We need to fetch the card data when the modal opens
  const card = useStore((state) => cardId ? state.domain.cards[cardId] : null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isOpen = !!cardId;

  // Sync state when card changes
  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description);
      setTags(card.tags);
      setDueDate(card.dueDate || '');
    }
  }, [card]);

  const handleSave = () => {
    if (!cardId) return;

    updateCard(cardId, {
      title,
      description,
      tags,
      dueDate: dueDate || null,
    });
    
    handleClose();
  };

  const handleDelete = () => {
    if (!cardId) return;
    deleteCard(cardId);
    setShowDeleteConfirm(false);
    handleClose();
  };

  const handleClose = () => {
    setModalOpen('editCard', null);
    setIsEditingDescription(false);
    setShowDeleteConfirm(false);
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

  if (!card) return null;

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose} title="Edit Card">
        <div className="flex flex-col gap-6">
          <Input
            label="Card Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-semibold text-lg"
          />
          
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-black dark:text-white">Description</label>
              <button 
                type="button" 
                onClick={() => setIsEditingDescription(!isEditingDescription)}
                className="text-xs text-neutral-500 hover:text-black dark:hover:text-white underline"
              >
                {isEditingDescription ? 'Preview' : 'Edit'}
              </button>
            </div>
            
            {isEditingDescription ? (
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details... (Markdown supported)"
                rows={6}
                autoFocus
              />
            ) : (
              <div 
                className="min-h-25 p-3 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-800 rounded-md cursor-pointer transition-colors"
                onClick={() => setIsEditingDescription(true)}
              >
                {description ? (
                  <MarkdownRenderer content={description} />
                ) : (
                  <span className="text-neutral-400 italic text-sm">No description provided. Click to add details.</span>
                )}
              </div>
            )}
          </div>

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

          <div className="flex justify-between items-center mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
            <Button type="button" variant="danger" onClick={() => setShowDeleteConfirm(true)} className="px-3">
              <Trash2 className="w-4 h-4" />
            </Button>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSave} disabled={!title.trim()}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Card"
        message="Are you sure you want to delete this card? This action cannot be undone."
        confirmText="Delete Card"
        variant="danger"
      />
    </>
  );
};
