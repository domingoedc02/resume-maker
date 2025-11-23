import { useState } from 'react';
import { Reference } from '@/types';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import styles from './EditorComponents.module.scss';

interface Props {
  data: Reference[];
  onChange: (data: Reference[]) => void;
}

export default function ReferencesEditor({ data, onChange }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(data[0]?.id || null);

  const addEntry = () => {
    const newEntry: Reference = {
      id: crypto.randomUUID(),
      name: '',
      title: '',
      company: '',
      email: '',
      phone: '',
      relationship: '',
    };
    onChange([...data, newEntry]);
    setExpandedId(newEntry.id);
  };

  const updateEntry = (id: string, field: keyof Reference, value: string) => {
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

  return (
    <div className={styles.editorSection}>
      {data.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No references added yet</p>
          <p className={styles.hint}>Most employers only need references upon request</p>
          <Button size="sm" onClick={addEntry}>Add Reference</Button>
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
                    {entry.name || 'Reference Name'}
                  </span>
                  <span className={styles.entrySubtitle}>
                    {entry.title ? `${entry.title} at ${entry.company}` : entry.company || 'Company'}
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
                    label="Full Name"
                    value={entry.name}
                    onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                    placeholder="Jane Smith"
                  />
                  <div className={styles.row}>
                    <Input
                      label="Job Title"
                      value={entry.title}
                      onChange={(e) => updateEntry(entry.id, 'title', e.target.value)}
                      placeholder="Engineering Manager"
                    />
                    <Input
                      label="Company"
                      value={entry.company}
                      onChange={(e) => updateEntry(entry.id, 'company', e.target.value)}
                      placeholder="Acme Inc."
                    />
                  </div>
                  <div className={styles.row}>
                    <Input
                      label="Email"
                      type="email"
                      value={entry.email || ''}
                      onChange={(e) => updateEntry(entry.id, 'email', e.target.value)}
                      placeholder="jane.smith@acme.com"
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      value={entry.phone || ''}
                      onChange={(e) => updateEntry(entry.id, 'phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <Input
                    label="Relationship"
                    value={entry.relationship || ''}
                    onChange={(e) => updateEntry(entry.id, 'relationship', e.target.value)}
                    placeholder="Former Manager"
                  />
                </div>
              )}
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={addEntry} fullWidth>
            + Add Another Reference
          </Button>
        </>
      )}
    </div>
  );
}
