import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { resumeService } from '@/services/resumeService';
import { Resume } from '@/types';
import { templateComponents } from '@/templates';
import Button from '@/components/common/Button';
import styles from './PublicResumePage.module.scss';

export default function PublicResumePage() {
  const { slug } = useParams<{ slug: string }>();
  const [resume, setResume] = useState<Resume | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (slug) {
      loadPublicResume(slug);
    }
  }, [slug]);

  const loadPublicResume = async (resumeSlug: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await resumeService.getPublicResume(resumeSlug);
      setResume(data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError('Resume not found. It may have been removed or the link is invalid.');
      } else {
        setError('Failed to load resume. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!slug || !resume?.allowDownload) return;

    setIsDownloading(true);
    try {
      const response = await fetch(`/api/public/resumes/${slug}/download/pdf`);
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      resumeService.downloadBlob(blob, `${resume.name || 'resume'}.pdf`);
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className={styles.publicResume}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading resume...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.publicResume}>
        <div className={styles.errorState}>
          <div className={styles.errorIcon}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2>Oops!</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!resume) {
    return null;
  }

  const TemplateComponent = templateComponents[resume.templateId] || templateComponents['modern-pro'];
  const content = resume.content || {
    personalInfo: { firstName: '', lastName: '', email: '', phone: '', location: '', summary: '' },
    workExperience: [],
    education: [],
    skills: [],
    skillDisplayType: 'simple' as const,
    projects: [],
    certifications: [],
    languages: [],
    references: [],
    customSections: [],
  };

  return (
    <div className={styles.publicResume}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.resumeTitle}>
            <h1>{resume.name}</h1>
            <span className={styles.sharedBy}>
              Shared by {resume.user?.firstName} {resume.user?.lastName}
            </span>
          </div>
          {resume.allowDownload && (
            <Button onClick={handleDownloadPdf} disabled={isDownloading}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {isDownloading ? 'Downloading...' : 'Download PDF'}
            </Button>
          )}
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.previewContainer}>
          <div className={styles.resumeWrapper}>
            <TemplateComponent
              content={content}
              sectionOrder={resume.sectionOrder}
              hiddenSections={resume.hiddenSections}
            />
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>
          Created with <strong>ResumeMaker</strong>
        </p>
      </footer>
    </div>
  );
}
