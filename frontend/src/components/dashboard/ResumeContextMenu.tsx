import { useEffect, useRef } from 'react';
import { Folder, Tag, Resume } from '@/types';
import styles from './ResumeContextMenu.module.scss';

interface Props {
  resume: Resume;
  position: { x: number; y: number };
  folders: Folder[];
  tags: Tag[];
  onClose: () => void;
  onMoveToFolder: (resumeId: string, folderId: string | null) => void;
  onToggleTag: (resumeId: string, tagId: string, isAdding: boolean) => void;
  onEdit: (resume: Resume) => void;
  onDuplicate: (resume: Resume) => void;
  onDownload: (resume: Resume) => void;
  onDelete: (resume: Resume) => void;
}

export default function ResumeContextMenu({
  resume,
  position,
  folders,
  tags,
  onClose,
  onMoveToFolder,
  onToggleTag,
  onEdit,
  onDuplicate,
  onDownload,
  onDelete,
}: Props) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust position to keep menu within viewport
  const adjustedPosition = { ...position };
  if (menuRef.current) {
    const rect = menuRef.current.getBoundingClientRect();
    if (position.x + rect.width > window.innerWidth) {
      adjustedPosition.x = window.innerWidth - rect.width - 10;
    }
    if (position.y + rect.height > window.innerHeight) {
      adjustedPosition.y = window.innerHeight - rect.height - 10;
    }
  }

  const resumeTagIds = resume.tags?.map((t) => t.id) || [];

  return (
    <div
      ref={menuRef}
      className={styles.menu}
      style={{ top: adjustedPosition.y, left: adjustedPosition.x }}
    >
      {/* Quick actions */}
      <div className={styles.section}>
        <button onClick={() => { onEdit(resume); onClose(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit
        </button>
        <button onClick={() => { onDuplicate(resume); onClose(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Duplicate
        </button>
        <button onClick={() => { onDownload(resume); onClose(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download PDF
        </button>
      </div>

      {/* Move to folder */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Move to Folder</div>
        <button
          className={!resume.folderId ? styles.active : ''}
          onClick={() => { onMoveToFolder(resume.id, null); onClose(); }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          No Folder
        </button>
        {folders.map((folder) => (
          <button
            key={folder.id}
            className={resume.folderId === folder.id ? styles.active : ''}
            onClick={() => { onMoveToFolder(resume.id, folder.id); onClose(); }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            {folder.name}
          </button>
        ))}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Tags</div>
          {tags.map((tag) => {
            const hasTag = resumeTagIds.includes(tag.id);
            return (
              <button
                key={tag.id}
                className={hasTag ? styles.active : ''}
                onClick={() => { onToggleTag(resume.id, tag.id, !hasTag); onClose(); }}
              >
                <span className={styles.tagDot} style={{ backgroundColor: tag.color }} />
                {tag.name}
                {hasTag && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={styles.checkmark}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Danger zone */}
      <div className={styles.section}>
        <button className={styles.danger} onClick={() => { onDelete(resume); onClose(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Delete
        </button>
      </div>
    </div>
  );
}
