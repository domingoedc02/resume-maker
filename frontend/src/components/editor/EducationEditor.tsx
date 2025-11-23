import { useState } from 'react';
import { Education } from '@/types';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import styles from './EditorComponents.module.scss';

interface Props {
  data: Education[];
  onChange: (data: Education[]) => void;
}

export default function EducationEditor({ data, onChange }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(data[0]?.id || null);

  const addEntry = () => {
    const newEntry: Education = {
      id: crypto.randomUUID(),
      institution: '',
      degree: '',
      fieldOfStudy: '',
      location: '',
      startDate: '',
      endDate: '',
      currentlyStudying: false,
      description: '',
    };
    onChange([...data, newEntry]);
    setExpandedId(newEntry.id);
  };

  const updateEntry = (id: string, field: keyof Education, value: string | boolean) => {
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

  const moveEntry = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= data.length) return;
    const newData = [...data];
    [newData[index], newData[newIndex]] = [newData[newIndex], newData[index]];
    onChange(newData);
  };

  return (
    <div className={styles.editorSection}>
      {data.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No education added yet</p>
          <Button size="sm" onClick={addEntry}>Add Education</Button>
        </div>
      ) : (
        <>
          {data.map((entry, index) => (
            <div key={entry.id} className={styles.entryCard}>
              <div
                className={styles.entryHeader}
                onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
              >
                <div className={styles.entryInfo}>
                  <span className={styles.entryTitle}>
                    {entry.degree || 'Degree'}
                  </span>
                  <span className={styles.entrySubtitle}>
                    {entry.institution || 'Institution'}
                  </span>
                </div>
                <div className={styles.entryActions}>
                  <button
                    onClick={(e) => { e.stopPropagation(); moveEntry(index, 'up'); }}
                    disabled={index === 0}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="18 15 12 9 6 15" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); moveEntry(index, 'down'); }}
                    disabled={index === data.length - 1}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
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
                    label="Institution"
                    value={entry.institution}
                    onChange={(e) => updateEntry(entry.id, 'institution', e.target.value)}
                    placeholder="Stanford University"
                  />
                  <div className={styles.row}>
                    <Input
                      label="Degree"
                      value={entry.degree}
                      onChange={(e) => updateEntry(entry.id, 'degree', e.target.value)}
                      placeholder="Bachelor of Science"
                    />
                    <Input
                      label="Field of Study"
                      value={entry.fieldOfStudy || ''}
                      onChange={(e) => updateEntry(entry.id, 'fieldOfStudy', e.target.value)}
                      placeholder="Computer Science"
                    />
                  </div>
                  <Input
                    label="Location"
                    value={entry.location || ''}
                    onChange={(e) => updateEntry(entry.id, 'location', e.target.value)}
                    placeholder="Stanford, CA"
                  />
                  <div className={styles.row}>
                    <Input
                      label="Start Date"
                      type="month"
                      value={entry.startDate}
                      onChange={(e) => updateEntry(entry.id, 'startDate', e.target.value)}
                    />
                    <Input
                      label="End Date"
                      type="month"
                      value={entry.endDate || ''}
                      onChange={(e) => updateEntry(entry.id, 'endDate', e.target.value)}
                      disabled={entry.currentlyStudying}
                    />
                  </div>
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={entry.currentlyStudying}
                      onChange={(e) => updateEntry(entry.id, 'currentlyStudying', e.target.checked)}
                    />
                    <span>Currently studying here</span>
                  </label>
                  <label className={styles.label}>Description (Optional)</label>
                  <textarea
                    className={styles.textarea}
                    value={entry.description || ''}
                    onChange={(e) => updateEntry(entry.id, 'description', e.target.value)}
                    placeholder="GPA, honors, relevant coursework..."
                    rows={3}
                  />
                </div>
              )}
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={addEntry} fullWidth>
            + Add Another Education
          </Button>
        </>
      )}
    </div>
  );
}
