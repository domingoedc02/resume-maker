import { ResumeContent } from '@/types';
import styles from './TwoColumnClassicTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function TwoColumnClassicTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      {/* Header spans full width */}
      <header className={styles.header}>
        <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        <div className={styles.contact}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      <div className={styles.columns}>
        {/* Left Sidebar */}
        <aside className={styles.sidebar}>
          {/* Skills */}
          {!hiddenSections.includes('skills') && skills.length > 0 && (
            <section className={styles.sideSection}>
              <h2>Skills</h2>
              <ul className={styles.skillList}>
                {skills.map((skill) => (
                  <li key={skill.id}>{skill.name}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Education */}
          {!hiddenSections.includes('education') && education.length > 0 && (
            <section className={styles.sideSection}>
              <h2>Education</h2>
              {education.map((edu) => (
                <div key={edu.id} className={styles.sideEntry}>
                  <h3>{edu.degree}</h3>
                  {edu.fieldOfStudy && <p className={styles.field}>{edu.fieldOfStudy}</p>}
                  <p className={styles.institution}>{edu.institution}</p>
                  <p className={styles.date}>
                    {formatDate(edu.endDate) || (edu.currentlyStudying ? 'Present' : formatDate(edu.startDate))}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Certifications */}
          {!hiddenSections.includes('certifications') && certifications.length > 0 && (
            <section className={styles.sideSection}>
              <h2>Certifications</h2>
              {certifications.map((cert) => (
                <div key={cert.id} className={styles.sideEntry}>
                  <h3>{cert.name}</h3>
                  <p className={styles.institution}>{cert.issuer}</p>
                  {cert.issueDate && <p className={styles.date}>{formatDate(cert.issueDate)}</p>}
                </div>
              ))}
            </section>
          )}

          {/* Languages */}
          {!hiddenSections.includes('languages') && languages.length > 0 && (
            <section className={styles.sideSection}>
              <h2>Languages</h2>
              <ul className={styles.langList}>
                {languages.map((lang) => (
                  <li key={lang.id}>
                    <span className={styles.langName}>{lang.name}</span>
                    <span className={styles.langLevel}>{lang.proficiency}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        {/* Main Content */}
        <main className={styles.main}>
          {/* Summary */}
          {!hiddenSections.includes('summary') && personalInfo.summary && (
            <section className={styles.section}>
              <h2>Professional Summary</h2>
              <p className={styles.summary}>{personalInfo.summary}</p>
            </section>
          )}

          {/* Work Experience */}
          {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
            <section className={styles.section}>
              <h2>Experience</h2>
              {workExperience.map((exp) => (
                <div key={exp.id} className={styles.entry}>
                  <div className={styles.entryHeader}>
                    <div>
                      <h3>{exp.jobTitle}</h3>
                      <p className={styles.company}>{exp.companyName}{exp.location && `, ${exp.location}`}</p>
                    </div>
                    <span className={styles.dateRange}>
                      {formatDate(exp.startDate)} - {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                    </span>
                  </div>
                  <div className={styles.description} dangerouslySetInnerHTML={{ __html: exp.description }} />
                </div>
              ))}
            </section>
          )}

          {/* Projects */}
          {!hiddenSections.includes('projects') && projects.length > 0 && (
            <section className={styles.section}>
              <h2>Projects</h2>
              {projects.map((project) => (
                <div key={project.id} className={styles.entry}>
                  <div className={styles.entryHeader}>
                    <h3>
                      {project.name}
                      {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer"> ↗</a>}
                    </h3>
                  </div>
                  <p className={styles.projectDesc}>{project.description}</p>
                  {project.technologies && project.technologies.length > 0 && (
                    <p className={styles.technologies}>
                      <strong>Technologies:</strong> {project.technologies.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* References */}
          {!hiddenSections.includes('references') && references.length > 0 && (
            <section className={styles.section}>
              <h2>References</h2>
              <div className={styles.refGrid}>
                {references.map((ref) => (
                  <div key={ref.id} className={styles.refItem}>
                    <strong>{ref.name}</strong>
                    <p>{ref.title}, {ref.company}</p>
                    {ref.email && <span>{ref.email}</span>}
                    {ref.phone && <span>{ref.phone}</span>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
