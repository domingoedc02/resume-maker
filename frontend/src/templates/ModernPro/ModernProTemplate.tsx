import { ResumeContent } from '@/types';
import styles from './ModernProTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function ModernProTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references, customSections } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      {/* Header */}
      <header className={styles.header}>
        <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        <div className={styles.contactInfo}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      {/* Summary */}
      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Professional Summary</h2>
          <p className={styles.summary}>{personalInfo.summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Work Experience</h2>
          {workExperience.map((exp) => (
            <div key={exp.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div>
                  <h3 className={styles.entryTitle}>{exp.jobTitle}</h3>
                  <p className={styles.entrySubtitle}>{exp.companyName}{exp.location && ` • ${exp.location}`}</p>
                </div>
                <span className={styles.entryDate}>
                  {formatDate(exp.startDate)} - {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                </span>
              </div>
              <div className={styles.entryContent} dangerouslySetInnerHTML={{ __html: exp.description }} />
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {!hiddenSections.includes('education') && education.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Education</h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div>
                  <h3 className={styles.entryTitle}>{edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}</h3>
                  <p className={styles.entrySubtitle}>{edu.institution}{edu.location && ` • ${edu.location}`}</p>
                </div>
                <span className={styles.entryDate}>
                  {formatDate(edu.startDate)} - {edu.currentlyStudying ? 'Present' : formatDate(edu.endDate)}
                </span>
              </div>
              {edu.description && <p className={styles.entryContent}>{edu.description}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {!hiddenSections.includes('skills') && skills.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Skills</h2>
          <div className={styles.skills}>
            {skills.map((skill) => (
              <span key={skill.id} className={styles.skill}>
                {skill.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {!hiddenSections.includes('projects') && projects.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Projects</h2>
          {projects.map((project) => (
            <div key={project.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <h3 className={styles.entryTitle}>
                  {project.name}
                  {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer"> ↗</a>}
                </h3>
                {(project.startDate || project.endDate) && (
                  <span className={styles.entryDate}>
                    {formatDate(project.startDate)} - {formatDate(project.endDate)}
                  </span>
                )}
              </div>
              <p className={styles.entryContent}>{project.description}</p>
              {project.technologies && project.technologies.length > 0 && (
                <div className={styles.technologies}>
                  {project.technologies.map((tech, i) => (
                    <span key={i} className={styles.tech}>{tech}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {!hiddenSections.includes('certifications') && certifications.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Certifications</h2>
          {certifications.map((cert) => (
            <div key={cert.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div>
                  <h3 className={styles.entryTitle}>{cert.name}</h3>
                  <p className={styles.entrySubtitle}>{cert.issuer}</p>
                </div>
                {cert.issueDate && <span className={styles.entryDate}>{formatDate(cert.issueDate)}</span>}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Languages */}
      {!hiddenSections.includes('languages') && languages.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Languages</h2>
          <div className={styles.languages}>
            {languages.map((lang) => (
              <span key={lang.id} className={styles.language}>
                {lang.name} <span className={styles.proficiency}>({lang.proficiency})</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* References */}
      {!hiddenSections.includes('references') && references.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>References</h2>
          <div className={styles.references}>
            {references.map((ref) => (
              <div key={ref.id} className={styles.reference}>
                <h3>{ref.name}</h3>
                <p>{ref.title} at {ref.company}</p>
                {ref.email && <p>{ref.email}</p>}
                {ref.phone && <p>{ref.phone}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Custom Sections */}
      {customSections.filter(s => !hiddenSections.includes(s.id)).map((section) => (
        <section key={section.id} className={styles.section}>
          <h2 className={styles.sectionTitle}>{section.title}</h2>
          <div dangerouslySetInnerHTML={{ __html: section.content }} />
        </section>
      ))}
    </div>
  );
}
