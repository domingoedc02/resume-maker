import { ResumeContent } from '@/types';
import styles from './CompactTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function CompactTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      {/* Compact Header */}
      <header className={styles.header}>
        <div className={styles.nameBlock}>
          <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        </div>
        <div className={styles.contactBlock}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      {/* Summary - condensed */}
      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <p className={styles.summary}>{personalInfo.summary}</p>
        </section>
      )}

      {/* Two-column layout for dense content */}
      <div className={styles.twoColumn}>
        {/* Left Column */}
        <div className={styles.leftCol}>
          {/* Work Experience */}
          {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
            <section className={styles.section}>
              <h2>Experience</h2>
              {workExperience.map((exp) => (
                <div key={exp.id} className={styles.entry}>
                  <div className={styles.entryLine}>
                    <strong>{exp.jobTitle}</strong>
                    <span className={styles.date}>
                      {formatDate(exp.startDate)} - {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                    </span>
                  </div>
                  <div className={styles.subLine}>{exp.companyName}</div>
                  <div className={styles.desc} dangerouslySetInnerHTML={{ __html: exp.description }} />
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
                  <div className={styles.entryLine}>
                    <strong>
                      {project.name}
                      {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer"> ↗</a>}
                    </strong>
                  </div>
                  <p className={styles.compactDesc}>{project.description}</p>
                  {project.technologies && project.technologies.length > 0 && (
                    <span className={styles.techLine}>{project.technologies.join(' · ')}</span>
                  )}
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Right Column */}
        <div className={styles.rightCol}>
          {/* Skills */}
          {!hiddenSections.includes('skills') && skills.length > 0 && (
            <section className={styles.section}>
              <h2>Skills</h2>
              <div className={styles.skillGrid}>
                {skills.map((skill) => (
                  <span key={skill.id} className={styles.skill}>{skill.name}</span>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {!hiddenSections.includes('education') && education.length > 0 && (
            <section className={styles.section}>
              <h2>Education</h2>
              {education.map((edu) => (
                <div key={edu.id} className={styles.compactEntry}>
                  <strong>{edu.degree}</strong>
                  {edu.fieldOfStudy && <span className={styles.field}>, {edu.fieldOfStudy}</span>}
                  <div className={styles.subLine}>{edu.institution}</div>
                  <span className={styles.smallDate}>
                    {formatDate(edu.endDate) || (edu.currentlyStudying ? 'Present' : '')}
                  </span>
                </div>
              ))}
            </section>
          )}

          {/* Certifications */}
          {!hiddenSections.includes('certifications') && certifications.length > 0 && (
            <section className={styles.section}>
              <h2>Certifications</h2>
              {certifications.map((cert) => (
                <div key={cert.id} className={styles.compactEntry}>
                  <strong>{cert.name}</strong>
                  <div className={styles.subLine}>{cert.issuer}</div>
                </div>
              ))}
            </section>
          )}

          {/* Languages */}
          {!hiddenSections.includes('languages') && languages.length > 0 && (
            <section className={styles.section}>
              <h2>Languages</h2>
              <div className={styles.langRow}>
                {languages.map((lang) => (
                  <span key={lang.id} className={styles.lang}>
                    {lang.name} ({lang.proficiency})
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* References - full width at bottom */}
      {!hiddenSections.includes('references') && references.length > 0 && (
        <section className={styles.section}>
          <h2>References</h2>
          <div className={styles.refRow}>
            {references.map((ref) => (
              <div key={ref.id} className={styles.ref}>
                <strong>{ref.name}</strong> - {ref.title}, {ref.company}
                {ref.email && <span> · {ref.email}</span>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
