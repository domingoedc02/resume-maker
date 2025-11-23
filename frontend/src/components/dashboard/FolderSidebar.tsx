import { useState } from 'react';
import { Folder } from '@/types';
import styles from './FolderSidebar.module.scss';

interface Props {
  folders: Folder[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: () => void;
  onEditFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
}

export default function FolderSidebar({
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onEditFolder,
  onDeleteFolder,
}: Props) {
  const [contextMenu, setContextMenu] = useState<{ folder: Folder; x: number; y: number } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, folder: Folder) => {
    e.preventDefault();
    setContextMenu({ folder, x: e.clientX, y: e.clientY });
  };

  const closeContextMenu = () => setContextMenu(null);

  const totalResumes = folders.reduce((sum, f) => sum + (f.resumeCount || 0), 0);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h3>Folders</h3>
        <button className={styles.addButton} onClick={onCreateFolder} title="New Folder">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      <nav className={styles.folderList}>
        <button
          className={`${styles.folderItem} ${selectedFolderId === null ? styles.active : ''}`}
          onClick={() => onSelectFolder(null)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span className={styles.folderName}>All Resumes</span>
          <span className={styles.count}>{totalResumes}</span>
        </button>

        {folders.map((folder) => (
          <button
            key={folder.id}
            className={`${styles.folderItem} ${selectedFolderId === folder.id ? styles.active : ''}`}
            onClick={() => onSelectFolder(folder.id)}
            onContextMenu={(e) => handleContextMenu(e, folder)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            <span className={styles.folderName}>{folder.name}</span>
            <span className={styles.count}>{folder.resumeCount || 0}</span>
          </button>
        ))}

        {folders.length === 0 && (
          <p className={styles.emptyState}>No folders yet</p>
        )}
      </nav>

      {contextMenu && (
        <>
          <div className={styles.contextOverlay} onClick={closeContextMenu} />
          <div
            className={styles.contextMenu}
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            <button
              onClick={() => {
                onEditFolder(contextMenu.folder);
                closeContextMenu();
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Rename
            </button>
            <button
              className={styles.danger}
              onClick={() => {
                onDeleteFolder(contextMenu.folder);
                closeContextMenu();
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              Delete
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
