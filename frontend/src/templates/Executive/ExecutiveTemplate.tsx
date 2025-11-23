import { ResumeContent } from '@/types';
import styles from './ExecutiveTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function ExecutiveTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, certifications, languages } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      <header className={styles.header}>
        <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        <div className={styles.contactBar}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
        <div className={styles.links}>
          {personalInfo.linkedIn && <a href={personalInfo.linkedIn}>{personalInfo.linkedIn}</a>}
          {personalInfo.website && <a href={personalInfo.website}>{personalInfo.website}</a>}
        </div>
      </header>

      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <h2>Executive Summary</h2>
          <p className={styles.summary}>{personalInfo.summary}</p>
        </section>
      )}

      {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
        <section className={styles.section}>
          <h2>Professional Experience</h2>
          {workExperience.map((exp) => (
            <div key={exp.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div className={styles.titleRow}>
                  <h3>{exp.jobTitle}</h3>
                  <span className={styles.date}>
                    {formatDate(exp.startDate)} — {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                  </span>
                </div>
                <div className={styles.company}>{exp.companyName}{exp.location && `, ${exp.location}`}</div>
              </div>
              <div className={styles.description} dangerouslySetInnerHTML={{ __html: exp.description }} />
            </div>
          ))}
        </section>
      )}

      {!hiddenSections.includes('education') && education.length > 0 && (
        <section className={styles.section}>
          <h2>Education</h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div className={styles.titleRow}>
                  <h3>{edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}</h3>
                  <span className={styles.date}>{formatDate(edu.endDate) || formatDate(edu.startDate)}</span>
                </div>
                <div className={styles.company}>{edu.institution}{edu.location && `, ${edu.location}`}</div>
              </div>
              {edu.description && <p className={styles.description}>{edu.description}</p>}
            </div>
          ))}
        </section>
      )}

      {!hiddenSections.includes('skills') && skills.length > 0 && (
        <section className={styles.section}>
          <h2>Core Competencies</h2>
          <div className={styles.competencies}>
            {skills.map((skill) => (
              <span key={skill.id}>{skill.name}</span>
            ))}
          </div>
        </section>
      )}

      {!hiddenSections.includes('certifications') && certifications.length > 0 && (
        <section className={styles.section}>
          <h2>Certifications & Licenses</h2>
          <div className={styles.certList}>
            {certifications.map((cert) => (
              <div key={cert.id} className={styles.certItem}>
                <strong>{cert.name}</strong> — {cert.issuer}
                {cert.issueDate && <span className={styles.certDate}> ({formatDate(cert.issueDate)})</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {!hiddenSections.includes('languages') && languages.length > 0 && (
        <section className={styles.section}>
          <h2>Languages</h2>
          <div className={styles.languageList}>
            {languages.map((lang) => (
              <span key={lang.id}>{lang.name} ({lang.proficiency})</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
