import { useState } from 'react';
import { Skill, SkillDisplayType, ProficiencyLevel } from '@/types';
import Button from '@/components/common/Button';
import styles from './EditorComponents.module.scss';

interface Props {
  data: Skill[];
  displayType: SkillDisplayType;
  onChange: (data: Skill[]) => void;
  onDisplayTypeChange: (type: SkillDisplayType) => void;
}

const PROFICIENCY_OPTIONS: { value: ProficiencyLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

export default function SkillsEditor({ data, displayType, onChange, onDisplayTypeChange }: Props) {
  const [newSkill, setNewSkill] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const addSkill = () => {
    if (!newSkill.trim()) return;
    const skill: Skill = {
      id: crypto.randomUUID(),
      name: newSkill.trim(),
      category: displayType === 'categorized' ? newCategory.trim() || undefined : undefined,
      proficiency: displayType === 'proficiency' ? 'intermediate' : undefined,
    };
    onChange([...data, skill]);
    setNewSkill('');
  };

  const updateSkill = (id: string, field: keyof Skill, value: string) => {
    onChange(data.map(skill =>
      skill.id === id ? { ...skill, [field]: value } : skill
    ));
  };

  const removeSkill = (id: string) => {
    onChange(data.filter(skill => skill.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  // Group skills by category for categorized display
  const groupedSkills = data.reduce((groups, skill) => {
    const category = skill.category || 'Other';
    if (!groups[category]) groups[category] = [];
    groups[category].push(skill);
    return groups;
  }, {} as Record<string, Skill[]>);

  return (
    <div className={styles.editorSection}>
      <div className={styles.displayTypeSelector}>
        <label className={styles.label}>Display Style</label>
        <div className={styles.radioGroup}>
          <label className={styles.radio}>
            <input
              type="radio"
              checked={displayType === 'simple'}
              onChange={() => onDisplayTypeChange('simple')}
            />
            <span>Simple List</span>
          </label>
          <label className={styles.radio}>
            <input
              type="radio"
              checked={displayType === 'categorized'}
              onChange={() => onDisplayTypeChange('categorized')}
            />
            <span>Categorized</span>
          </label>
          <label className={styles.radio}>
            <input
              type="radio"
              checked={displayType === 'proficiency'}
              onChange={() => onDisplayTypeChange('proficiency')}
            />
            <span>With Proficiency</span>
          </label>
        </div>
      </div>

      <div className={styles.skillInput}>
        <input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a skill and press Enter"
          className={styles.input}
        />
        {displayType === 'categorized' && (
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Category (optional)"
            className={styles.input}
          />
        )}
        <Button size="sm" onClick={addSkill}>Add</Button>
      </div>

      {data.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No skills added yet</p>
          <p className={styles.hint}>Add skills like "JavaScript", "Project Management", etc.</p>
        </div>
      ) : displayType === 'categorized' ? (
        <div className={styles.skillCategories}>
          {Object.entries(groupedSkills).map(([category, skills]) => (
            <div key={category} className={styles.skillCategory}>
              <h4 className={styles.categoryTitle}>{category}</h4>
              <div className={styles.skillTags}>
                {skills.map(skill => (
                  <div key={skill.id} className={styles.skillTag}>
                    <span>{skill.name}</span>
                    <button onClick={() => removeSkill(skill.id)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : displayType === 'proficiency' ? (
        <div className={styles.skillList}>
          {data.map(skill => (
            <div key={skill.id} className={styles.skillItem}>
              <span className={styles.skillName}>{skill.name}</span>
              <select
                value={skill.proficiency || 'intermediate'}
                onChange={(e) => updateSkill(skill.id, 'proficiency', e.target.value)}
                className={styles.proficiencySelect}
              >
                {PROFICIENCY_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <button onClick={() => removeSkill(skill.id)} className={styles.deleteBtn}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.skillTags}>
          {data.map(skill => (
            <div key={skill.id} className={styles.skillTag}>
              <span>{skill.name}</span>
              <button onClick={() => removeSkill(skill.id)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
