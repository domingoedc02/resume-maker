import { useState, useEffect } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { Tag } from '@/types';
import { tagService } from '@/services/tagService';
import styles from './TagManager.module.scss';

const TAG_COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#6366f1', // indigo
  '#84cc16', // lime
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tags: Tag[];
  onTagsChange: () => void;
}

export default function TagManager({ isOpen, onClose, tags, onTagsChange }: Props) {
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNewTagName('');
      setNewTagColor(TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)]);
      setEditingTag(null);
      setError('');
    }
  }, [isOpen]);

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = newTagName.trim();
    if (!trimmedName) {
      setError('Tag name is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await tagService.createTag({ name: trimmedName, color: newTagColor });
      setNewTagName('');
      setNewTagColor(TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)]);
      onTagsChange();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create tag');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateTag = async () => {
    if (!editingTag) return;

    setIsSubmitting(true);
    try {
      await tagService.updateTag(editingTag.id, {
        name: editingTag.name,
        color: editingTag.color,
      });
      setEditingTag(null);
      onTagsChange();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update tag');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTag = async (tag: Tag) => {
    if (!confirm(`Delete tag "${tag.name}"? This will remove it from all resumes.`)) return;

    try {
      await tagService.deleteTag(tag.id);
      onTagsChange();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete tag');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Tags">
      <div className={styles.container}>
        {/* Create new tag form */}
        <form onSubmit={handleCreateTag} className={styles.createForm}>
          <div className={styles.inputGroup}>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="New tag name"
              className={styles.input}
            />
            <div className={styles.colorPicker}>
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`${styles.colorOption} ${newTagColor === color ? styles.selected : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setNewTagColor(color)}
                />
              ))}
            </div>
          </div>
          <Button type="submit" disabled={isSubmitting || !newTagName.trim()}>
            Add Tag
          </Button>
        </form>

        {error && <p className={styles.error}>{error}</p>}

        {/* Tags list */}
        <div className={styles.tagsList}>
          {tags.length === 0 ? (
            <p className={styles.emptyState}>No tags yet. Create one above!</p>
          ) : (
            tags.map((tag) => (
              <div key={tag.id} className={styles.tagItem}>
                {editingTag?.id === tag.id ? (
                  <div className={styles.editForm}>
                    <input
                      type="text"
                      value={editingTag.name}
                      onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                      className={styles.input}
                      autoFocus
                    />
                    <div className={styles.colorPicker}>
                      {TAG_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={`${styles.colorOption} ${editingTag.color === color ? styles.selected : ''}`}
                          style={{ backgroundColor: color }}
                          onClick={() => setEditingTag({ ...editingTag, color })}
                        />
                      ))}
                    </div>
                    <div className={styles.editActions}>
                      <Button size="sm" onClick={handleUpdateTag} disabled={isSubmitting}>
                        Save
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setEditingTag(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={styles.tagPreview}>
                      <span className={styles.tagChip} style={{ backgroundColor: tag.color }}>
                        {tag.name}
                      </span>
                    </div>
                    <div className={styles.tagActions}>
                      <button
                        className={styles.iconButton}
                        onClick={() => setEditingTag(tag)}
                        title="Edit"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        className={`${styles.iconButton} ${styles.danger}`}
                        onClick={() => handleDeleteTag(tag)}
                        title="Delete"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
