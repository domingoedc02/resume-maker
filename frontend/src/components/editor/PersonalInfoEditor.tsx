import { PersonalInfo } from '@/types';
import Input from '@/components/common/Input';
import styles from './EditorComponents.module.scss';

interface Props {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
  showSummary?: boolean;
}

export default function PersonalInfoEditor({ data, onChange, showSummary = false }: Props) {
  const handleChange = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...data, [field]: value });
  };

  if (showSummary) {
    return (
      <div className={styles.editorSection}>
        <label className={styles.label}>Professional Summary</label>
        <textarea
          className={styles.textarea}
          value={data.summary || ''}
          onChange={(e) => handleChange('summary', e.target.value)}
          placeholder="Write a brief professional summary highlighting your experience and skills..."
          rows={5}
        />
        <p className={styles.hint}>2-4 sentences summarizing your professional background</p>
      </div>
    );
  }

  return (
    <div className={styles.editorSection}>
      <div className={styles.row}>
        <Input
          label="First Name"
          value={data.firstName}
          onChange={(e) => handleChange('firstName', e.target.value)}
          placeholder="John"
        />
        <Input
          label="Last Name"
          value={data.lastName}
          onChange={(e) => handleChange('lastName', e.target.value)}
          placeholder="Doe"
        />
      </div>
      <Input
        label="Email"
        type="email"
        value={data.email}
        onChange={(e) => handleChange('email', e.target.value)}
        placeholder="john.doe@example.com"
      />
      <Input
        label="Phone"
        type="tel"
        value={data.phone || ''}
        onChange={(e) => handleChange('phone', e.target.value)}
        placeholder="+1 (555) 123-4567"
      />
      <Input
        label="Location"
        value={data.location || ''}
        onChange={(e) => handleChange('location', e.target.value)}
        placeholder="San Francisco, CA"
      />
      <Input
        label="LinkedIn"
        value={data.linkedIn || ''}
        onChange={(e) => handleChange('linkedIn', e.target.value)}
        placeholder="linkedin.com/in/johndoe"
      />
      <Input
        label="Website / Portfolio"
        value={data.website || ''}
        onChange={(e) => handleChange('website', e.target.value)}
        placeholder="johndoe.com"
      />
    </div>
  );
}
