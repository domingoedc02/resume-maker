import { useState } from 'react';
import { Certification } from '@/types';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import styles from './EditorComponents.module.scss';

interface Props {
  data: Certification[];
  onChange: (data: Certification[]) => void;
}

export default function CertificationsEditor({ data, onChange }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(data[0]?.id || null);

  const addEntry = () => {
    const newEntry: Certification = {
      id: crypto.randomUUID(),
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: '',
    };
    onChange([...data, newEntry]);
    setExpandedId(newEntry.id);
  };

  const updateEntry = (id: string, field: keyof Certification, value: string) => {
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
          <p>No certifications added yet</p>
          <Button size="sm" onClick={addEntry}>Add Certification</Button>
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
                    {entry.name || 'Untitled Certification'}
                  </span>
                  <span className={styles.entrySubtitle}>
                    {entry.issuer || 'Issuer'}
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
                    label="Certification Name"
                    value={entry.name}
                    onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                    placeholder="AWS Solutions Architect"
                  />
                  <Input
                    label="Issuing Organization"
                    value={entry.issuer}
                    onChange={(e) => updateEntry(entry.id, 'issuer', e.target.value)}
                    placeholder="Amazon Web Services"
                  />
                  <div className={styles.row}>
                    <Input
                      label="Issue Date"
                      type="month"
                      value={entry.issueDate || ''}
                      onChange={(e) => updateEntry(entry.id, 'issueDate', e.target.value)}
                    />
                    <Input
                      label="Expiry Date (if applicable)"
                      type="month"
                      value={entry.expiryDate || ''}
                      onChange={(e) => updateEntry(entry.id, 'expiryDate', e.target.value)}
                    />
                  </div>
                  <Input
                    label="Credential ID"
                    value={entry.credentialId || ''}
                    onChange={(e) => updateEntry(entry.id, 'credentialId', e.target.value)}
                    placeholder="ABC123XYZ"
                  />
                  <Input
                    label="Credential URL"
                    value={entry.credentialUrl || ''}
                    onChange={(e) => updateEntry(entry.id, 'credentialUrl', e.target.value)}
                    placeholder="https://verify.example.com/ABC123"
                  />
                </div>
              )}
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={addEntry} fullWidth>
            + Add Another Certification
          </Button>
        </>
      )}
    </div>
  );
}
