import { useState } from 'react';
import { Project } from '@/types';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import styles from './EditorComponents.module.scss';

interface Props {
  data: Project[];
  onChange: (data: Project[]) => void;
}

export default function ProjectsEditor({ data, onChange }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(data[0]?.id || null);

  const addEntry = () => {
    const newEntry: Project = {
      id: crypto.randomUUID(),
      name: '',
      description: '',
      url: '',
      startDate: '',
      endDate: '',
      technologies: [],
    };
    onChange([...data, newEntry]);
    setExpandedId(newEntry.id);
  };

  const updateEntry = (id: string, field: keyof Project, value: string | string[]) => {
    onChange(data.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const removeEntry = (id: string) => {
    onChange(data.filter(entry => entry.id !== id));
    if (expandedId === id) {
      setExpandedId(data.find(e => e.id !== id)?.id || null);
    }
  };

  const handleTechnologies = (id: string, value: string) => {
    const technologies = value.split(',').map(t => t.trim()).filter(t => t);
    updateEntry(id, 'technologies', technologies);
  };

  return (
    <div className={styles.editorSection}>
      {data.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No projects added yet</p>
          <Button size="sm" onClick={addEntry}>Add Project</Button>
        </div>
      ) : (
        <>
          {data.map((entry) => (
            <div key={entry.id} className={styles.entryCard}>
              <div
                className={styles.entryHeader}
                onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
              >
                <div className={styles.entryInfo}>
                  <span className={styles.entryTitle}>
                    {entry.name || 'Untitled Project'}
                  </span>
                </div>
                <div className={styles.entryActions}>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeEntry(entry.id); }}
                    className={styles.deleteBtn}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                  <svg
                    className={`${styles.chevron} ${expandedId === entry.id ? styles.expanded : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>

              {expandedId === entry.id && (
                <div className={styles.entryContent}>
                  <Input
                    label="Project Name"
                    value={entry.name}
                    onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                    placeholder="My Awesome Project"
                  />
                  <Input
                    label="Project URL"
                    value={entry.url || ''}
                    onChange={(e) => updateEntry(entry.id, 'url', e.target.value)}
                    placeholder="https://github.com/username/project"
                  />
                  <div className={styles.row}>
                    <Input
                      label="Start Date"
                      type="month"
                      value={entry.startDate || ''}
                      onChange={(e) => updateEntry(entry.id, 'startDate', e.target.value)}
                    />
                    <Input
                      label="End Date"
                      type="month"
                      value={entry.endDate || ''}
                      onChange={(e) => updateEntry(entry.id, 'endDate', e.target.value)}
                    />
                  </div>
                  <label className={styles.label}>Description</label>
                  <textarea
                    className={styles.textarea}
                    value={entry.description}
                    onChange={(e) => updateEntry(entry.id, 'description', e.target.value)}
                    placeholder="Describe what you built and your role..."
                    rows={3}
                  />
                  <Input
                    label="Technologies (comma-separated)"
                    value={entry.technologies?.join(', ') || ''}
                    onChange={(e) => handleTechnologies(entry.id, e.target.value)}
                    placeholder="React, Node.js, PostgreSQL"
                  />
                </div>
              )}
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={addEntry} fullWidth>
            + Add Another Project
          </Button>
        </>
      )}
    </div>
  );
}
