import { useState } from 'react';
import { templates, templateComponents } from '@/templates';
import { ResumeContent } from '@/types';
import Button from '@/components/common/Button';
import styles from './TemplateSelectModal.module.scss';

interface TemplateSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (templateId: string) => void;
}

const SAMPLE_CONTENT: ResumeContent = {
  personalInfo: {
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@email.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
    linkedIn: 'linkedin.com/in/johnsmith',
    website: 'johnsmith.dev',
    summary: 'Experienced professional with 8+ years in software development. Passionate about building scalable solutions and leading cross-functional teams.',
  },
  workExperience: [
    {
      id: '1',
      company: 'Tech Company',
      position: 'Senior Developer',
      location: 'San Francisco, CA',
      startDate: '2020-01',
      endDate: '',
      current: true,
      description: 'Led development of key features and mentored junior developers.',
      highlights: ['Increased performance by 40%', 'Led team of 5 engineers'],
    },
  ],
  education: [
    {
      id: '1',
      institution: 'University of Technology',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      location: 'Boston, MA',
      startDate: '2012-09',
      endDate: '2016-05',
      gpa: '3.8',
      highlights: [],
    },
  ],
  skills: [
    { id: '1', name: 'JavaScript', level: 'expert' },
    { id: '2', name: 'React', level: 'expert' },
    { id: '3', name: 'Node.js', level: 'advanced' },
    { id: '4', name: 'TypeScript', level: 'advanced' },
  ],
  skillDisplayType: 'simple',
  projects: [],
  certifications: [],
  languages: [{ id: '1', name: 'English', proficiency: 'native' }],
  references: [],
  customSections: [],
};

const DEFAULT_SECTION_ORDER = [
  'personalInfo',
  'summary',
  'workExperience',
  'education',
  'skills',
];

const categories = [
  { id: 'all', label: 'All Templates' },
  { id: 'professional', label: 'Professional' },
  { id: 'modern', label: 'Modern' },
  { id: 'classic', label: 'Classic' },
  { id: 'creative', label: 'Creative' },
  { id: 'minimal', label: 'Minimal' },
];

export default function TemplateSelectModal({ isOpen, onClose, onSelect }: TemplateSelectModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState('modern-pro');
  const [activeCategory, setActiveCategory] = useState('all');
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredTemplates = activeCategory === 'all'
    ? templates
    : templates.filter(t => t.category === activeCategory);

  const previewTemplateId = hoveredTemplate || selectedTemplate;
  const PreviewComponent = templateComponents[previewTemplateId];

  const handleSelect = () => {
    onSelect(selectedTemplate);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Choose a Template</h2>
          <p>Select a template to get started with your resume</p>
          <button className={styles.closeButton} onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.sidebar}>
            <div className={styles.categories}>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  className={`${styles.categoryButton} ${activeCategory === cat.id ? styles.active : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className={styles.templateGrid}>
              {filteredTemplates.map(template => (
                <button
                  key={template.id}
                  className={`${styles.templateCard} ${selectedTemplate === template.id ? styles.selected : ''}`}
                  onClick={() => setSelectedTemplate(template.id)}
                  onMouseEnter={() => setHoveredTemplate(template.id)}
                  onMouseLeave={() => setHoveredTemplate(null)}
                >
                  <div className={styles.templatePreviewMini}>
                    {(() => {
                      const MiniComponent = templateComponents[template.id];
                      return MiniComponent ? (
                        <div className={styles.miniPreviewWrapper}>
                          <MiniComponent
                            content={SAMPLE_CONTENT}
                            sectionOrder={DEFAULT_SECTION_ORDER}
                            hiddenSections={[]}
                          />
                        </div>
                      ) : null;
                    })()}
                  </div>
                  <div className={styles.templateInfo}>
                    <span className={styles.templateName}>{template.name}</span>
                    {selectedTemplate === template.id && (
                      <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.preview}>
            <div className={styles.previewHeader}>
              <h3>Preview</h3>
              <span className={styles.templateLabel}>
                {templates.find(t => t.id === previewTemplateId)?.name}
              </span>
            </div>
            <div className={styles.previewContainer}>
              <div className={styles.previewWrapper}>
                {PreviewComponent && (
                  <PreviewComponent
                    content={SAMPLE_CONTENT}
                    sectionOrder={DEFAULT_SECTION_ORDER}
                    hiddenSections={[]}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSelect}>
            Create Resume with {templates.find(t => t.id === selectedTemplate)?.name}
          </Button>
        </div>
      </div>
    </div>
  );
}
