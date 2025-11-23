import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { resumeService } from '@/services/resumeService';
import { Resume, ResumeContent } from '@/types';
import { templates } from '@/templates';
import Button from '@/components/common/Button';
import PersonalInfoEditor from '@/components/editor/PersonalInfoEditor';
import WorkExperienceEditor from '@/components/editor/WorkExperienceEditor';
import EducationEditor from '@/components/editor/EducationEditor';
import SkillsEditor from '@/components/editor/SkillsEditor';
import ProjectsEditor from '@/components/editor/ProjectsEditor';
import CertificationsEditor from '@/components/editor/CertificationsEditor';
import LanguagesEditor from '@/components/editor/LanguagesEditor';
import ReferencesEditor from '@/components/editor/ReferencesEditor';
import ResumePreview from '@/components/editor/ResumePreview';
import VersionHistoryPanel from '@/components/editor/VersionHistoryPanel';
import styles from './EditorPage.module.scss';

const DEFAULT_CONTENT: ResumeContent = {
  personalInfo: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    website: '',
    summary: '',
  },
  workExperience: [],
  education: [],
  skills: [],
  skillDisplayType: 'simple',
  projects: [],
  certifications: [],
  languages: [],
  references: [],
  customSections: [],
};

const DEFAULT_SECTION_ORDER = [
  'personalInfo',
  'summary',
  'workExperience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
  'references',
];

const SECTION_LABELS: Record<string, string> = {
  personalInfo: 'Personal Info',
  summary: 'Professional Summary',
  workExperience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
  references: 'References',
};

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [resume, setResume] = useState<Resume | null>(null);
  const [content, setContent] = useState<ResumeContent>(DEFAULT_CONTENT);
  const [sectionOrder, setSectionOrder] = useState<string[]>(DEFAULT_SECTION_ORDER);
  const [hiddenSections, setHiddenSections] = useState<string[]>([]);
  const [templateId, setTemplateId] = useState('modern-pro');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [activeSection, setActiveSection] = useState<string>('personalInfo');
  const [previewScale, setPreviewScale] = useState(0.6);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [isNewResume, setIsNewResume] = useState(id === 'new');
  const [resumeName, setResumeName] = useState('Untitled Resume');
  const [paperSize, setPaperSize] = useState<'letter' | 'a4'>('letter');

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef(content);
  contentRef.current = content;

  useEffect(() => {
    if (id && id !== 'new') {
      loadResume(id);
    } else if (id === 'new') {
      // Initialize with defaults for new resume
      setContent(DEFAULT_CONTENT);
      setSectionOrder(DEFAULT_SECTION_ORDER);
      setHiddenSections([]);
      // Use template from URL parameter if provided, otherwise default to modern-pro
      const templateParam = searchParams.get('template');
      const validTemplate = templates.find(t => t.id === templateParam);
      setTemplateId(validTemplate ? templateParam! : 'modern-pro');
      setResumeName('Untitled Resume');
      setIsNewResume(true);
      setIsLoading(false);
    }
  }, [id, searchParams]);

  const loadResume = async (resumeId: string) => {
    setIsLoading(true);
    try {
      const data = await resumeService.getResume(resumeId);
      setResume(data);

      // Parse JSON strings from API response
      const parsedContent = typeof data.content === 'string'
        ? JSON.parse(data.content)
        : data.content;
      const parsedSectionOrder = typeof data.sectionOrder === 'string'
        ? JSON.parse(data.sectionOrder)
        : data.sectionOrder;
      const parsedHiddenSections = typeof data.hiddenSections === 'string'
        ? JSON.parse(data.hiddenSections)
        : data.hiddenSections;

      setContent(parsedContent || DEFAULT_CONTENT);
      setSectionOrder(parsedSectionOrder || DEFAULT_SECTION_ORDER);
      setHiddenSections(parsedHiddenSections || []);
      setTemplateId(data.templateId || 'modern-pro');
      setResumeName(data.name || 'Untitled Resume');
      setIsNewResume(false);
    } catch {
      toast.error('Failed to load resume');
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const saveResume = useCallback(async () => {
    setIsSaving(true);
    try {
      if (isNewResume) {
        // Create new resume
        const newResume = await resumeService.createResume({
          name: resumeName,
          templateId,
          content: JSON.stringify(contentRef.current),
          sectionOrder: JSON.stringify(sectionOrder),
          hiddenSections: JSON.stringify(hiddenSections),
        });
        setResume(newResume);
        setIsNewResume(false);
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        toast.success('Resume created successfully!');
        // Navigate to the real ID to update the URL
        navigate(`/editor/${newResume.id}`, { replace: true });
      } else if (id && resume) {
        // Update existing resume
        await resumeService.updateResume(id, {
          name: resumeName,
          templateId,
          content: JSON.stringify(contentRef.current),
          sectionOrder: JSON.stringify(sectionOrder),
          hiddenSections: JSON.stringify(hiddenSections),
        });
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
      }
    } catch {
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  }, [id, resume, isNewResume, resumeName, templateId, sectionOrder, hiddenSections, navigate]);

  const triggerAutoSave = useCallback(() => {
    setHasUnsavedChanges(true);
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveResume();
    }, 2000);
  }, [saveResume]);

  const updateContent = useCallback(<K extends keyof ResumeContent>(
    key: K,
    value: ResumeContent[K]
  ) => {
    setContent(prev => ({ ...prev, [key]: value }));
    triggerAutoSave();
  }, [triggerAutoSave]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(sectionOrder);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSectionOrder(items);
    triggerAutoSave();
  };

  const toggleSection = (section: string) => {
    setHiddenSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
    triggerAutoSave();
  };

  const handleTemplateChange = (newTemplateId: string) => {
    setTemplateId(newTemplateId);
    triggerAutoSave();
  };

  const handleExportPdf = async () => {
    if (!id || isNewResume) {
      toast.error('Please save the resume first before exporting');
      return;
    }
    setIsExporting(true);
    try {
      const blob = await resumeService.exportPdf(id);
      const filename = `${resumeName || 'resume'}.pdf`;
      resumeService.downloadBlob(blob, filename);
      toast.success('PDF downloaded successfully!');
    } catch {
      toast.error('Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportDocx = async () => {
    if (!id || isNewResume) {
      toast.error('Please save the resume first before exporting');
      return;
    }
    setIsExporting(true);
    try {
      const blob = await resumeService.exportDocx(id);
      const filename = `${resumeName || 'resume'}.docx`;
      resumeService.downloadBlob(blob, filename);
      toast.success('DOCX downloaded successfully!');
    } catch {
      toast.error('Failed to export DOCX');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const renderSectionEditor = (section: string) => {
    switch (section) {
      case 'personalInfo':
      case 'summary':
        return (
          <PersonalInfoEditor
            data={content.personalInfo}
            onChange={(data) => updateContent('personalInfo', data)}
            showSummary={section === 'summary'}
          />
        );
      case 'workExperience':
        return (
          <WorkExperienceEditor
            data={content.workExperience}
            onChange={(data) => updateContent('workExperience', data)}
          />
        );
      case 'education':
        return (
          <EducationEditor
            data={content.education}
            onChange={(data) => updateContent('education', data)}
          />
        );
      case 'skills':
        return (
          <SkillsEditor
            data={content.skills}
            displayType={content.skillDisplayType}
            onChange={(data) => updateContent('skills', data)}
            onDisplayTypeChange={(type) => updateContent('skillDisplayType', type)}
          />
        );
      case 'projects':
        return (
          <ProjectsEditor
            data={content.projects}
            onChange={(data) => updateContent('projects', data)}
          />
        );
      case 'certifications':
        return (
          <CertificationsEditor
            data={content.certifications}
            onChange={(data) => updateContent('certifications', data)}
          />
        );
      case 'languages':
        return (
          <LanguagesEditor
            data={content.languages}
            onChange={(data) => updateContent('languages', data)}
          />
        );
      case 'references':
        return (
          <ReferencesEditor
            data={content.references}
            onChange={(data) => updateContent('references', data)}
          />
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className={styles.editor}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading resume...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.editor}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backButton} onClick={() => navigate('/dashboard')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <input
            type="text"
            className={styles.resumeName}
            value={resumeName}
            onChange={(e) => {
              setResumeName(e.target.value);
              if (resume) {
                setResume({ ...resume, name: e.target.value });
              }
              triggerAutoSave();
            }}
            placeholder="Resume name"
          />
        </div>

        <div className={styles.headerCenter}>
          <select
            className={styles.templateSelect}
            value={templateId}
            onChange={(e) => handleTemplateChange(e.target.value)}
          >
            {templates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.saveStatus}>
            {isSaving ? 'Saving...' : hasUnsavedChanges ? 'Unsaved changes' : lastSaved ? `Saved ${lastSaved.toLocaleTimeString()}` : ''}
          </span>
          <Button size="sm" onClick={saveResume} loading={isSaving}>
            Save
          </Button>
          {!isNewResume && (
            <button
              className={styles.historyButton}
              onClick={() => setShowVersionHistory(true)}
              title="Version History"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </button>
          )}
          <div className={styles.exportButtons}>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportPdf}
              loading={isExporting}
              disabled={isExporting}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="12" y2="18" />
                <line x1="15" y1="15" x2="12" y2="18" />
              </svg>
              PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportDocx}
              loading={isExporting}
              disabled={isExporting}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="12" y2="18" />
                <line x1="15" y1="15" x2="12" y2="18" />
              </svg>
              DOCX
            </Button>
          </div>
          <Button size="sm" variant="outline" className={styles.mobilePreviewBtn} onClick={() => setShowMobilePreview(!showMobilePreview)}>
            {showMobilePreview ? 'Edit' : 'Preview'}
          </Button>
        </div>
      </header>

      <div className={styles.main}>
        <aside className={`${styles.editorPanel} ${showMobilePreview ? styles.hidden : ''}`}>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="sections">
              {(provided) => (
                <div
                  className={styles.sections}
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  {sectionOrder.map((section, index) => (
                    <Draggable key={section} draggableId={section} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`${styles.sectionItem} ${activeSection === section ? styles.active : ''} ${snapshot.isDragging ? styles.dragging : ''}`}
                        >
                          <div className={styles.sectionHeader} onClick={() => setActiveSection(section)}>
                            <div className={styles.sectionDrag} {...provided.dragHandleProps}>
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="9" cy="6" r="1.5" />
                                <circle cx="15" cy="6" r="1.5" />
                                <circle cx="9" cy="12" r="1.5" />
                                <circle cx="15" cy="12" r="1.5" />
                                <circle cx="9" cy="18" r="1.5" />
                                <circle cx="15" cy="18" r="1.5" />
                              </svg>
                            </div>
                            <span className={styles.sectionTitle}>{SECTION_LABELS[section] || section}</span>
                            <button
                              className={styles.visibilityToggle}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSection(section);
                              }}
                            >
                              {hiddenSections.includes(section) ? (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                  <line x1="1" y1="1" x2="23" y2="23" />
                                </svg>
                              ) : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              )}
                            </button>
                          </div>
                          {activeSection === section && (
                            <div className={styles.sectionContent}>
                              {renderSectionEditor(section)}
                            </div>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </aside>

        <main className={`${styles.previewPanel} ${showMobilePreview ? styles.visible : ''}`}>
          <div className={styles.previewControls}>
            <div className={styles.paperSizeSelector}>
              <label>Paper Size:</label>
              <div className={styles.paperSizeButtons}>
                <button
                  className={`${styles.paperSizeBtn} ${paperSize === 'letter' ? styles.active : ''}`}
                  onClick={() => setPaperSize('letter')}
                  title="US Letter (8.5 x 11 in)"
                >
                  Letter
                </button>
                <button
                  className={`${styles.paperSizeBtn} ${paperSize === 'a4' ? styles.active : ''}`}
                  onClick={() => setPaperSize('a4')}
                  title="A4 (210 x 297 mm)"
                >
                  A4
                </button>
              </div>
            </div>
            <div className={styles.zoomControls}>
              <button onClick={() => setPreviewScale(s => Math.max(0.3, s - 0.1))}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <span>{Math.round(previewScale * 100)}%</span>
              <button onClick={() => setPreviewScale(s => Math.min(1.5, s + 0.1))}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
          </div>
          <div className={styles.previewContainer}>
            <ResumePreview
              content={content}
              templateId={templateId}
              sectionOrder={sectionOrder}
              hiddenSections={hiddenSections}
              scale={previewScale}
              paperSize={paperSize}
            />
          </div>
        </main>
      </div>

      {id && !isNewResume && (
        <VersionHistoryPanel
          resumeId={id}
          isOpen={showVersionHistory}
          onClose={() => setShowVersionHistory(false)}
          onRestore={() => id && loadResume(id)}
        />
      )}
    </div>
  );
}
