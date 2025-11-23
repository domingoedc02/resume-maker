import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { resumeService } from '@/services/resumeService';
import { ResumeVersion } from '@/types';
import Button from '@/components/common/Button';
import styles from './VersionHistoryPanel.module.scss';

interface Props {
  resumeId: string;
  isOpen: boolean;
  onClose: () => void;
  onRestore: () => void;
}

export default function VersionHistoryPanel({ resumeId, isOpen, onClose, onRestore }: Props) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [restoringVersion, setRestoringVersion] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && resumeId) {
      loadVersions();
    }
  }, [isOpen, resumeId]);

  const loadVersions = async () => {
    setIsLoading(true);
    try {
      const data = await resumeService.getVersionHistory(resumeId);
      setVersions(data);
    } catch (error) {
      toast.error('Failed to load version history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async (versionNumber: number) => {
    if (!confirm(`Are you sure you want to restore to version ${versionNumber}? Your current changes will be saved as a new version.`)) {
      return;
    }

    setRestoringVersion(versionNumber);
    try {
      await resumeService.restoreVersion(resumeId, versionNumber);
      toast.success(`Restored to version ${versionNumber}`);
      onRestore();
      onClose();
    } catch (error) {
      toast.error('Failed to restore version');
    } finally {
      setRestoringVersion(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isOpen) return null;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3>Version History</h3>
        <button className={styles.closeButton} onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className={styles.content}>
        {isLoading ? (
          <div className={styles.loading}>
            <div className={styles.spinner} />
            <p>Loading versions...</p>
          </div>
        ) : versions.length === 0 ? (
          <div className={styles.empty}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <p>No version history yet</p>
            <span>Versions are saved automatically when you make changes</span>
          </div>
        ) : (
          <div className={styles.versionList}>
            {versions.map((version, index) => (
              <div key={version.id} className={styles.versionItem}>
                <div className={styles.versionInfo}>
                  <div className={styles.versionNumber}>
                    Version {version.versionNumber}
                    {index === 0 && <span className={styles.latestBadge}>Latest</span>}
                  </div>
                  <div className={styles.versionDate}>
                    {formatDate(version.createdAt)}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRestore(version.versionNumber)}
                  disabled={restoringVersion !== null || index === 0}
                >
                  {restoringVersion === version.versionNumber ? 'Restoring...' : 'Restore'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
