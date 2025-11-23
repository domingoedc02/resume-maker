import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { resumeService } from '@/services/resumeService';
import { folderService } from '@/services/folderService';
import { tagService } from '@/services/tagService';
import { Resume, Folder, Tag } from '@/types';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import FolderSidebar from '@/components/dashboard/FolderSidebar';
import FolderModal from '@/components/dashboard/FolderModal';
import TagManager from '@/components/dashboard/TagManager';
import ResumeContextMenu from '@/components/dashboard/ResumeContextMenu';
import TemplateSelectModal from '@/components/dashboard/TemplateSelectModal';
import styles from './DashboardPage.module.scss';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter state
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'name'>('updated');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modal states
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isTagManagerOpen, setIsTagManagerOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);

  // Import state
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importName, setImportName] = useState('');

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{ resume: Resume; x: number; y: number } | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadResumes();
  }, [selectedFolderId, selectedTagId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [resumesData, foldersData, tagsData] = await Promise.all([
        resumeService.getResumes(),
        folderService.getFolders(),
        tagService.getTags(),
      ]);
      setResumes(resumesData);
      setFolders(foldersData);
      setTags(tagsData);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadResumes = async () => {
    try {
      const data = await resumeService.getResumes(
        selectedFolderId || undefined,
        selectedTagId || undefined
      );
      setResumes(data);
    } catch (error) {
      toast.error('Failed to load resumes');
    }
  };

  const loadFolders = async () => {
    try {
      const data = await folderService.getFolders();
      setFolders(data);
    } catch (error) {
      toast.error('Failed to load folders');
    }
  };

  const loadTags = async () => {
    try {
      const data = await tagService.getTags();
      setTags(data);
    } catch (error) {
      toast.error('Failed to load tags');
    }
  };

  const handleCreateResume = () => {
    setIsTemplateModalOpen(true);
  };

  const handleSelectTemplate = (templateId: string) => {
    setIsTemplateModalOpen(false);
    navigate(`/editor/new?template=${templateId}`);
  };

  // Filtered and sorted resumes
  const filteredResumes = useMemo(() => {
    let result = [...resumes];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (resume) =>
          resume.name.toLowerCase().includes(query) ||
          resume.tags?.some((tag) => tag.name.toLowerCase().includes(query))
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updated':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

    return result;
  }, [resumes, searchQuery, sortBy]);

  // Import handlers
  const handleOpenImportModal = () => {
    setIsImportModalOpen(true);
    setSelectedFile(null);
    setImportName('');
    setImportError(null);
  };

  const handleCloseImportModal = () => {
    setIsImportModalOpen(false);
    setSelectedFile(null);
    setImportName('');
    setImportError(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setImportError('Please select a PDF file');
        setSelectedFile(null);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setImportError('File size must be less than 10MB');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setImportError(null);
      if (!importName) {
        setImportName(file.name.replace('.pdf', ''));
      }
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsImporting(true);
    setImportError(null);

    try {
      const resume = await resumeService.importFromPdf(selectedFile, importName || undefined);
      handleCloseImportModal();
      navigate(`/editor/${resume.id}`);
    } catch (error: any) {
      setImportError(error.response?.data?.message || 'Failed to import PDF. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setImportError('Please select a PDF file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setImportError('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
      setImportError(null);
      if (!importName) {
        setImportName(file.name.replace('.pdf', ''));
      }
    }
  };

  // Folder handlers
  const handleCreateFolder = () => {
    setEditingFolder(null);
    setIsFolderModalOpen(true);
  };

  const handleEditFolder = (folder: Folder) => {
    setEditingFolder(folder);
    setIsFolderModalOpen(true);
  };

  const handleDeleteFolder = async (folder: Folder) => {
    if (!confirm(`Delete folder "${folder.name}"? Resumes in this folder will be moved to "All Resumes".`)) return;

    try {
      await folderService.deleteFolder(folder.id);
      if (selectedFolderId === folder.id) {
        setSelectedFolderId(null);
      }
      loadFolders();
      loadResumes();
      toast.success('Folder deleted');
    } catch (error) {
      toast.error('Failed to delete folder');
    }
  };

  const handleFolderSubmit = async (name: string) => {
    if (editingFolder) {
      await folderService.updateFolder(editingFolder.id, { name });
      toast.success('Folder renamed');
    } else {
      await folderService.createFolder({ name });
      toast.success('Folder created');
    }
    loadFolders();
  };

  // Resume actions
  const handleResumeContextMenu = (e: React.MouseEvent, resume: Resume) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ resume, x: e.clientX, y: e.clientY });
  };

  const handleMoveToFolder = async (resumeId: string, folderId: string | null) => {
    try {
      await resumeService.updateResume(resumeId, { folderId: folderId || undefined });
      loadResumes();
      loadFolders();
      toast.success(folderId ? 'Moved to folder' : 'Removed from folder');
    } catch (error) {
      toast.error('Failed to move resume');
    }
  };

  const handleToggleTag = async (resumeId: string, tagId: string, isAdding: boolean) => {
    try {
      const resume = resumes.find((r) => r.id === resumeId);
      if (!resume) return;

      const currentTagIds = resume.tags?.map((t) => t.id) || [];
      const newTagIds = isAdding
        ? [...currentTagIds, tagId]
        : currentTagIds.filter((id) => id !== tagId);

      await resumeService.updateResume(resumeId, { tagIds: newTagIds });
      loadResumes();
      toast.success(isAdding ? 'Tag added' : 'Tag removed');
    } catch (error) {
      toast.error('Failed to update tags');
    }
  };

  const handleDuplicate = async (resume: Resume) => {
    try {
      const duplicated = await resumeService.duplicateResume(resume.id);
      setResumes([duplicated, ...resumes]);
      toast.success('Resume duplicated');
    } catch (error) {
      toast.error('Failed to duplicate resume');
    }
  };

  const handleDelete = async (resume: Resume) => {
    if (!confirm('Are you sure you want to delete this resume?')) return;

    setDeletingId(resume.id);
    try {
      await resumeService.deleteResume(resume.id);
      setResumes(resumes.filter((r) => r.id !== resume.id));
      loadFolders();
      toast.success('Resume deleted');
    } catch (error) {
      toast.error('Failed to delete resume');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (resume: Resume) => {
    try {
      const blob = await resumeService.exportPdf(resume.id);
      resumeService.downloadBlob(blob, `${resume.name}.pdf`);
      toast.success('Resume downloaded');
    } catch (error) {
      toast.error('Failed to download resume');
    }
  };

  // Filter display
  const getFilterTitle = () => {
    if (selectedFolderId) {
      const folder = folders.find((f) => f.id === selectedFolderId);
      return folder?.name || 'Folder';
    }
    return 'All Resumes';
  };

  if (isLoading) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading your resumes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <FolderSidebar
        folders={folders}
        selectedFolderId={selectedFolderId}
        onSelectFolder={setSelectedFolderId}
        onCreateFolder={handleCreateFolder}
        onEditFolder={handleEditFolder}
        onDeleteFolder={handleDeleteFolder}
      />

      <div className={styles.mainContent}>
        <header className={styles.header}>
          <div>
            <h1>Welcome back, {user?.firstName}!</h1>
            <p>Manage your resumes and create new ones</p>
          </div>
          <div className={styles.headerActions}>
            <Button variant="outline" onClick={() => setIsTagManagerOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
              Tags
            </Button>
            <Button variant="outline" onClick={handleOpenImportModal}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import PDF
            </Button>
            <Button onClick={handleCreateResume}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New Resume
            </Button>
          </div>
        </header>

        <section className={styles.resumesSection}>
          <div className={styles.sectionHeader}>
            <h2>{getFilterTitle()}</h2>
            <div className={styles.filterControls}>
              <div className={styles.searchBox}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search resumes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    className={styles.clearSearch}
                    onClick={() => setSearchQuery('')}
                    title="Clear search"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>

              {tags.length > 0 && (
                <select
                  className={styles.filterSelect}
                  value={selectedTagId || ''}
                  onChange={(e) => setSelectedTagId(e.target.value || null)}
                >
                  <option value="">All Tags</option>
                  {tags.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {tag.name}
                    </option>
                  ))}
                </select>
              )}

              <select
                className={styles.filterSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'updated' | 'created' | 'name')}
              >
                <option value="updated">Last Modified</option>
                <option value="created">Date Created</option>
                <option value="name">Name</option>
              </select>

              <div className={styles.viewToggle}>
                <button
                  className={`${styles.viewButton} ${viewMode === 'grid' ? styles.active : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                </button>
                <button
                  className={`${styles.viewButton} ${viewMode === 'list' ? styles.active : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List view"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {filteredResumes.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
              </div>
              <h3>{searchQuery ? 'No resumes found' : 'No resumes yet'}</h3>
              <p>{searchQuery ? 'Try a different search term' : 'Create your first resume or import an existing PDF'}</p>
              {!searchQuery && (
                <div className={styles.emptyActions}>
                  <Button variant="outline" onClick={handleOpenImportModal}>Import PDF</Button>
                  <Button onClick={handleCreateResume}>Create Resume</Button>
                </div>
              )}
            </div>
          ) : (
            <div className={`${styles.resumeGrid} ${viewMode === 'list' ? styles.listView : ''}`}>
              {filteredResumes.map((resume) => (
                <div
                  key={resume.id}
                  className={`${styles.resumeCard} ${deletingId === resume.id ? styles.deleting : ''}`}
                  onClick={() => navigate(`/editor/${resume.id}`)}
                  onContextMenu={(e) => handleResumeContextMenu(e, resume)}
                >
                  <div className={styles.resumePreview}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  </div>
                  <div className={styles.resumeInfo}>
                    <h3>{resume.name}</h3>
                    <p>Last edited: {new Date(resume.updatedAt).toLocaleDateString()}</p>
                    {resume.tags && resume.tags.length > 0 && (
                      <div className={styles.resumeTags}>
                        {resume.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag.id}
                            className={styles.tagChip}
                            style={{ backgroundColor: tag.color }}
                          >
                            {tag.name}
                          </span>
                        ))}
                        {resume.tags.length > 3 && (
                          <span className={styles.moreTagsCount}>+{resume.tags.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className={styles.resumeActions}>
                    <button
                      className={styles.actionButton}
                      title="Download PDF"
                      onClick={(e) => { e.stopPropagation(); handleDownload(resume); }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </button>
                    <button
                      className={styles.actionButton}
                      title="Duplicate"
                      onClick={(e) => { e.stopPropagation(); handleDuplicate(resume); }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                    <button
                      className={styles.moreButton}
                      title="More actions"
                      onClick={(e) => handleResumeContextMenu(e, resume)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="1" />
                        <circle cx="12" cy="5" r="1" />
                        <circle cx="12" cy="19" r="1" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ResumeContextMenu
          resume={contextMenu.resume}
          position={{ x: contextMenu.x, y: contextMenu.y }}
          folders={folders}
          tags={tags}
          onClose={() => setContextMenu(null)}
          onMoveToFolder={handleMoveToFolder}
          onToggleTag={handleToggleTag}
          onEdit={(resume) => navigate(`/editor/${resume.id}`)}
          onDuplicate={handleDuplicate}
          onDownload={handleDownload}
          onDelete={handleDelete}
        />
      )}

      {/* Folder Modal */}
      <FolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        onSubmit={handleFolderSubmit}
        folder={editingFolder}
      />

      {/* Tag Manager Modal */}
      <TagManager
        isOpen={isTagManagerOpen}
        onClose={() => setIsTagManagerOpen(false)}
        tags={tags}
        onTagsChange={loadTags}
      />

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={handleCloseImportModal}
        title="Import Resume from PDF"
        size="md"
      >
        <div className={styles.importModal}>
          <p className={styles.importDescription}>
            Upload an existing resume PDF and we'll extract the content to create a new editable resume.
          </p>

          <div
            className={`${styles.dropZone} ${selectedFile ? styles.hasFile : ''}`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,application/pdf"
              onChange={handleFileSelect}
              className={styles.fileInput}
            />
            {selectedFile ? (
              <>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <span className={styles.fileName}>{selectedFile.name}</span>
                <span className={styles.fileSize}>
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </>
            ) : (
              <>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>Drag and drop your PDF here</span>
                <span className={styles.orText}>or click to browse</span>
              </>
            )}
          </div>

          <div className={styles.importNameField}>
            <label htmlFor="importName">Resume Name (optional)</label>
            <input
              type="text"
              id="importName"
              value={importName}
              onChange={(e) => setImportName(e.target.value)}
              placeholder="Enter a name for your resume"
            />
          </div>

          {importError && (
            <div className={styles.importError}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {importError}
            </div>
          )}

          <div className={styles.importActions}>
            <Button variant="outline" onClick={handleCloseImportModal}>
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!selectedFile || isImporting}
            >
              {isImporting ? 'Importing...' : 'Import Resume'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Template Selection Modal */}
      <TemplateSelectModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelect={handleSelectTemplate}
      />
    </div>
  );
}
