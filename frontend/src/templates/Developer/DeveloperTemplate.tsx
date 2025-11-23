import { ResumeContent } from '@/types';
import styles from './DeveloperTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function DeveloperTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  // Group skills by category if available
  const groupedSkills = skills.reduce((acc, skill) => {
    const category = skill.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {} as Record<string, typeof skills>);

  return (
    <div className={styles.resume}>
      {/* Terminal-style Header */}
      <header className={styles.header}>
        <div className={styles.terminal}>
          <div className={styles.terminalBar}>
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.terminalTitle}>~/resume</span>
          </div>
          <div className={styles.terminalContent}>
            <div className={styles.prompt}>
              <span className={styles.user}>guest</span>
              <span className={styles.at}>@</span>
              <span className={styles.host}>portfolio</span>
              <span className={styles.colon}>:</span>
              <span className={styles.path}>~</span>
              <span className={styles.dollar}>$</span>
              <span className={styles.command}> cat about.txt</span>
            </div>
            <h1 className={styles.name}>{personalInfo.firstName} {personalInfo.lastName}</h1>
            <div className={styles.contact}>
              {personalInfo.email && <span>📧 {personalInfo.email}</span>}
              {personalInfo.phone && <span>📱 {personalInfo.phone}</span>}
              {personalInfo.location && <span>📍 {personalInfo.location}</span>}
              {personalInfo.linkedIn && <span>💼 {personalInfo.linkedIn}</span>}
              {personalInfo.website && <span>🌐 {personalInfo.website}</span>}
            </div>
          </div>
        </div>
      </header>

      {/* Summary */}
      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>About
          </h2>
          <p className={styles.summary}>{personalInfo.summary}</p>
        </section>
      )}

      {/* Technical Skills */}
      {!hiddenSections.includes('skills') && skills.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>Tech Stack
          </h2>
          <div className={styles.skillsGrid}>
            {Object.entries(groupedSkills).map(([category, categorySkills]) => (
              <div key={category} className={styles.skillCategory}>
                <h3 className={styles.categoryName}>{category}</h3>
                <div className={styles.skillTags}>
                  {categorySkills.map((skill) => (
                    <span key={skill.id} className={styles.skillTag}>
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects - Highlighted for developers */}
      {!hiddenSections.includes('projects') && projects.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>Projects
          </h2>
          <div className={styles.projectsGrid}>
            {projects.map((project) => (
              <div key={project.id} className={styles.projectCard}>
                <div className={styles.projectHeader}>
                  <h3>
                    <span className={styles.folder}>📁</span> {project.name}
                  </h3>
                  {project.url && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer" className={styles.projectLink}>
                      View →
                    </a>
                  )}
                </div>
                <p className={styles.projectDesc}>{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <div className={styles.techStack}>
                    {project.technologies.map((tech, i) => (
                      <code key={i} className={styles.techBadge}>{tech}</code>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Work Experience */}
      {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>Experience
          </h2>
          {workExperience.map((exp) => (
            <div key={exp.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div>
                  <h3 className={styles.role}>{exp.jobTitle}</h3>
                  <p className={styles.company}>
                    @ {exp.companyName}{exp.location && ` • ${exp.location}`}
                  </p>
                </div>
                <span className={styles.date}>
                  {formatDate(exp.startDate)} → {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                </span>
              </div>
              <div className={styles.description} dangerouslySetInnerHTML={{ __html: exp.description }} />
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {!hiddenSections.includes('education') && education.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>Education
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div>
                  <h3 className={styles.role}>{edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}</h3>
                  <p className={styles.company}>{edu.institution}</p>
                </div>
                <span className={styles.date}>
                  {formatDate(edu.startDate)} → {edu.currentlyStudying ? 'Present' : formatDate(edu.endDate)}
                </span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {!hiddenSections.includes('certifications') && certifications.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>Certifications
          </h2>
          <div className={styles.certGrid}>
            {certifications.map((cert) => (
              <div key={cert.id} className={styles.certBadge}>
                <span className={styles.certIcon}>🏆</span>
                <div>
                  <strong>{cert.name}</strong>
                  <span>{cert.issuer}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Languages */}
      {!hiddenSections.includes('languages') && languages.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>Languages
          </h2>
          <div className={styles.languagesList}>
            {languages.map((lang) => (
              <span key={lang.id} className={styles.langBadge}>
                {lang.name} <span className={styles.profLevel}>({lang.proficiency})</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* References */}
      {!hiddenSections.includes('references') && references.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.comment}>// </span>References
          </h2>
          <div className={styles.refGrid}>
            {references.map((ref) => (
              <div key={ref.id} className={styles.refCard}>
                <strong>{ref.name}</strong>
                <span>{ref.title} @ {ref.company}</span>
                {ref.email && <span className={styles.refContact}>{ref.email}</span>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
