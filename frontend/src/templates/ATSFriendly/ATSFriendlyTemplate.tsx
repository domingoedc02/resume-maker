import { ResumeContent } from '@/types';
import styles from './ATSFriendlyTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function ATSFriendlyTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // Strip HTML tags for ATS compatibility
  const stripHtml = (html: string) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  return (
    <div className={styles.resume}>
      {/* Header - Simple and clear */}
      <header className={styles.header}>
        <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        <div className={styles.contact}>
          {[
            personalInfo.email,
            personalInfo.phone,
            personalInfo.location,
            personalInfo.linkedIn,
            personalInfo.website
          ].filter(Boolean).join(' | ')}
        </div>
      </header>

      {/* Professional Summary */}
      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <h2>PROFESSIONAL SUMMARY</h2>
          <p>{personalInfo.summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
        <section className={styles.section}>
          <h2>WORK EXPERIENCE</h2>
          {workExperience.map((exp) => (
            <div key={exp.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.title}>{exp.jobTitle}</span>
                <span className={styles.date}>
                  {formatDate(exp.startDate)} - {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                </span>
              </div>
              <div className={styles.subtitle}>
                {exp.companyName}{exp.location && `, ${exp.location}`}
              </div>
              <div className={styles.content}>
                {stripHtml(exp.description).split('\n').filter(Boolean).map((line, i) => (
                  <p key={i}>• {line.replace(/^[•\-\*]\s*/, '')}</p>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {!hiddenSections.includes('education') && education.length > 0 && (
        <section className={styles.section}>
          <h2>EDUCATION</h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.title}>
                  {edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}
                </span>
                <span className={styles.date}>
                  {formatDate(edu.startDate)} - {edu.currentlyStudying ? 'Present' : formatDate(edu.endDate)}
                </span>
              </div>
              <div className={styles.subtitle}>
                {edu.institution}{edu.location && `, ${edu.location}`}
              </div>
              {edu.description && <p className={styles.content}>{edu.description}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Skills - Simple list format for ATS */}
      {!hiddenSections.includes('skills') && skills.length > 0 && (
        <section className={styles.section}>
          <h2>SKILLS</h2>
          <p className={styles.skillsList}>
            {skills.map(s => s.name).join(' • ')}
          </p>
        </section>
      )}

      {/* Projects */}
      {!hiddenSections.includes('projects') && projects.length > 0 && (
        <section className={styles.section}>
          <h2>PROJECTS</h2>
          {projects.map((project) => (
            <div key={project.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.title}>{project.name}</span>
                {(project.startDate || project.endDate) && (
                  <span className={styles.date}>
                    {formatDate(project.startDate)} - {formatDate(project.endDate)}
                  </span>
                )}
              </div>
              <p className={styles.content}>{project.description}</p>
              {project.technologies && project.technologies.length > 0 && (
                <p className={styles.technologies}>
                  Technologies: {project.technologies.join(', ')}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {!hiddenSections.includes('certifications') && certifications.length > 0 && (
        <section className={styles.section}>
          <h2>CERTIFICATIONS</h2>
          {certifications.map((cert) => (
            <div key={cert.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.title}>{cert.name}</span>
                {cert.issueDate && <span className={styles.date}>{formatDate(cert.issueDate)}</span>}
              </div>
              <div className={styles.subtitle}>{cert.issuer}</div>
              {cert.credentialId && <div className={styles.credential}>Credential ID: {cert.credentialId}</div>}
            </div>
          ))}
        </section>
      )}

      {/* Languages */}
      {!hiddenSections.includes('languages') && languages.length > 0 && (
        <section className={styles.section}>
          <h2>LANGUAGES</h2>
          <p className={styles.languagesList}>
            {languages.map(l => `${l.name} (${l.proficiency})`).join(' • ')}
          </p>
        </section>
      )}

      {/* References */}
      {!hiddenSections.includes('references') && references.length > 0 && (
        <section className={styles.section}>
          <h2>REFERENCES</h2>
          {references.map((ref) => (
            <div key={ref.id} className={styles.reference}>
              <strong>{ref.name}</strong> - {ref.title}, {ref.company}
              {ref.email && <span> | {ref.email}</span>}
              {ref.phone && <span> | {ref.phone}</span>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
