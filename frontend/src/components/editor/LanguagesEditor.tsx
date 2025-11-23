import { Language } from '@/types';
import Button from '@/components/common/Button';
import styles from './EditorComponents.module.scss';

interface Props {
  data: Language[];
  onChange: (data: Language[]) => void;
}

const PROFICIENCY_OPTIONS = [
  { value: 'basic', label: 'Basic' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'professional', label: 'Professional' },
  { value: 'fluent', label: 'Fluent' },
  { value: 'native', label: 'Native' },
] as const;

export default function LanguagesEditor({ data, onChange }: Props) {
  const addEntry = () => {
    const newEntry: Language = {
      id: crypto.randomUUID(),
      name: '',
      proficiency: 'professional',
    };
    onChange([...data, newEntry]);
  };

  const updateEntry = (id: string, field: keyof Language, value: string) => {
    onChange(data.map(entry =>
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const removeEntry = (id: string) => {
    onChange(data.filter(entry => entry.id !== id));
  };

  return (
    <div className={styles.editorSection}>
      {data.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No languages added yet</p>
          <Button size="sm" onClick={addEntry}>Add Language</Button>
        </div>
      ) : (
        <>
          <div className={styles.languageList}>
            {data.map((entry) => (
              <div key={entry.id} className={styles.languageItem}>
                <input
                  type="text"
                  value={entry.name}
                  onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                  placeholder="Language name"
                  className={styles.input}
                />
                <select
                  value={entry.proficiency}
                  onChange={(e) => updateEntry(entry.id, 'proficiency', e.target.value)}
                  className={styles.select}
                >
                  {PROFICIENCY_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <button
                  onClick={() => removeEntry(entry.id)}
                  className={styles.deleteBtn}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={addEntry} fullWidth>
            + Add Another Language
          </Button>
        </>
      )}
    </div>
  );
}
