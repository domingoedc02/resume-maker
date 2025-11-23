import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { templates, templateComponents } from '@/templates';
import { ResumeContent } from '@/types';
import Button from '@/components/common/Button';
import styles from './TemplatesPage.module.scss';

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
    {
      id: '2',
      company: 'Startup Inc',
      position: 'Full Stack Developer',
      location: 'New York, NY',
      startDate: '2017-06',
      endDate: '2019-12',
      current: false,
      description: 'Developed and maintained web applications.',
      highlights: ['Built customer portal from scratch', 'Reduced load time by 60%'],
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
      highlights: ["Dean's List", 'Senior Project Award'],
    },
  ],
  skills: [
    { id: '1', name: 'JavaScript', level: 'expert' },
    { id: '2', name: 'React', level: 'expert' },
    { id: '3', name: 'Node.js', level: 'advanced' },
    { id: '4', name: 'TypeScript', level: 'advanced' },
    { id: '5', name: 'Python', level: 'intermediate' },
    { id: '6', name: 'AWS', level: 'intermediate' },
  ],
  skillDisplayType: 'simple',
  projects: [
    {
      id: '1',
      name: 'E-commerce Platform',
      description: 'Built a full-featured e-commerce platform with React and Node.js',
      technologies: ['React', 'Node.js', 'PostgreSQL'],
      link: 'github.com/johnsmith/ecommerce',
      startDate: '2021-01',
      endDate: '2021-06',
    },
  ],
  certifications: [
    {
      id: '1',
      name: 'AWS Solutions Architect',
      issuer: 'Amazon Web Services',
      date: '2022-03',
      credentialId: 'AWS-123456',
    },
  ],
  languages: [
    { id: '1', name: 'English', proficiency: 'native' },
    { id: '2', name: 'Spanish', proficiency: 'intermediate' },
  ],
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
];

const categories = [
  { id: 'all', label: 'All Templates', count: templates.length },
  { id: 'professional', label: 'Professional', count: templates.filter(t => t.category === 'professional').length },
  { id: 'modern', label: 'Modern', count: templates.filter(t => t.category === 'modern').length },
  { id: 'classic', label: 'Classic', count: templates.filter(t => t.category === 'classic').length },
  { id: 'creative', label: 'Creative', count: templates.filter(t => t.category === 'creative').length },
  { id: 'minimal', label: 'Minimal', count: templates.filter(t => t.category === 'minimal').length },
];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const filteredTemplates = activeCategory === 'all'
    ? templates
    : templates.filter(t => t.category === activeCategory);

  const handleUseTemplate = (templateId: string) => {
    navigate(`/editor/new?template=${templateId}`);
  };

  const handlePreview = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const closePreview = () => {
    setSelectedTemplate(null);
  };

  const PreviewComponent = selectedTemplate ? templateComponents[selectedTemplate] : null;

  return (
    <div className={styles.templatesPage}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Resume Templates</h1>
          <p>Choose from our collection of professionally designed templates</p>
        </div>
      </header>

      <div className={styles.content}>
        <aside className={styles.sidebar}>
          <h3>Categories</h3>
          <nav className={styles.categoryNav}>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`${styles.categoryItem} ${activeCategory === cat.id ? styles.active : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span>{cat.label}</span>
                <span className={styles.count}>{cat.count}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className={styles.main}>
          <div className={styles.templateCount}>
            Showing {filteredTemplates.length} template{filteredTemplates.length !== 1 ? 's' : ''}
          </div>

          <div className={styles.templateGrid}>
            {filteredTemplates.map(template => {
              const TemplateComponent = templateComponents[template.id];
              return (
                <div key={template.id} className={styles.templateCard}>
                  <div className={styles.templatePreview}>
                    {TemplateComponent && (
                      <div className={styles.previewWrapper}>
                        <TemplateComponent
                          content={SAMPLE_CONTENT}
                          sectionOrder={DEFAULT_SECTION_ORDER}
                          hiddenSections={[]}
                        />
                      </div>
                    )}
                    <div className={styles.overlay}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePreview(template.id)}
                      >
                        Preview
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUseTemplate(template.id)}
                      >
                        Use Template
                      </Button>
                    </div>
                  </div>
                  <div className={styles.templateInfo}>
                    <h3>{template.name}</h3>
                    <p>{template.description}</p>
                    <span className={styles.categoryBadge}>{template.category}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* Full Preview Modal */}
      {selectedTemplate && PreviewComponent && (
        <div className={styles.previewModal} onClick={closePreview}>
          <div className={styles.previewModalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.previewModalHeader}>
              <div>
                <h2>{templates.find(t => t.id === selectedTemplate)?.name}</h2>
                <p>{templates.find(t => t.id === selectedTemplate)?.description}</p>
              </div>
              <div className={styles.previewModalActions}>
                <Button variant="outline" onClick={closePreview}>
                  Close
                </Button>
                <Button onClick={() => handleUseTemplate(selectedTemplate)}>
                  Use This Template
                </Button>
              </div>
            </div>
            <div className={styles.previewModalBody}>
              <div className={styles.fullPreviewWrapper}>
                <PreviewComponent
                  content={SAMPLE_CONTENT}
                  sectionOrder={DEFAULT_SECTION_ORDER}
                  hiddenSections={[]}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
