import { ResumeContent } from '@/types';
import styles from './CreativeTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function CreativeTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      {/* Hero Header */}
      <header className={styles.header}>
        <div className={styles.heroContent}>
          <h1 className={styles.name}>
            <span className={styles.firstName}>{personalInfo.firstName}</span>
            <span className={styles.lastName}>{personalInfo.lastName}</span>
          </h1>
          {!hiddenSections.includes('summary') && personalInfo.summary && (
            <p className={styles.tagline}>{personalInfo.summary}</p>
          )}
        </div>
        <div className={styles.contactStrip}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      <div className={styles.content}>
        {/* Skills - Prominent placement */}
        {!hiddenSections.includes('skills') && skills.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.titleText}>Expertise</span>
              <span className={styles.titleLine} />
            </h2>
            <div className={styles.skillCloud}>
              {skills.map((skill, index) => (
                <span
                  key={skill.id}
                  className={styles.skillBubble}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Work Experience */}
        {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.titleText}>Experience</span>
              <span className={styles.titleLine} />
            </h2>
            {workExperience.map((exp) => (
              <div key={exp.id} className={styles.experienceCard}>
                <div className={styles.cardAccent} />
                <div className={styles.cardContent}>
                  <div className={styles.cardHeader}>
                    <h3>{exp.jobTitle}</h3>
                    <span className={styles.dateBadge}>
                      {formatDate(exp.startDate)} - {exp.currentlyWorking ? 'Now' : formatDate(exp.endDate)}
                    </span>
                  </div>
                  <p className={styles.company}>{exp.companyName}{exp.location && ` · ${exp.location}`}</p>
                  <div className={styles.description} dangerouslySetInnerHTML={{ __html: exp.description }} />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Projects */}
        {!hiddenSections.includes('projects') && projects.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.titleText}>Projects</span>
              <span className={styles.titleLine} />
            </h2>
            <div className={styles.projectGrid}>
              {projects.map((project) => (
                <div key={project.id} className={styles.projectCard}>
                  <h3>
                    {project.name}
                    {project.url && (
                      <a href={project.url} target="_blank" rel="noopener noreferrer">↗</a>
                    )}
                  </h3>
                  <p>{project.description}</p>
                  {project.technologies && project.technologies.length > 0 && (
                    <div className={styles.techRow}>
                      {project.technologies.map((tech, i) => (
                        <span key={i} className={styles.techPill}>{tech}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {!hiddenSections.includes('education') && education.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.titleText}>Education</span>
              <span className={styles.titleLine} />
            </h2>
            {education.map((edu) => (
              <div key={edu.id} className={styles.eduCard}>
                <div className={styles.eduIcon}>🎓</div>
                <div className={styles.eduContent}>
                  <h3>{edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}</h3>
                  <p>{edu.institution}</p>
                  <span className={styles.eduDate}>
                    {formatDate(edu.startDate)} - {edu.currentlyStudying ? 'Present' : formatDate(edu.endDate)}
                  </span>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Bottom row - Certifications & Languages */}
        <div className={styles.bottomRow}>
          {!hiddenSections.includes('certifications') && certifications.length > 0 && (
            <section className={styles.miniSection}>
              <h2 className={styles.miniTitle}>Certifications</h2>
              <div className={styles.certList}>
                {certifications.map((cert) => (
                  <div key={cert.id} className={styles.certItem}>
                    <span className={styles.certBadge}>✓</span>
                    <div>
                      <strong>{cert.name}</strong>
                      <span>{cert.issuer}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!hiddenSections.includes('languages') && languages.length > 0 && (
            <section className={styles.miniSection}>
              <h2 className={styles.miniTitle}>Languages</h2>
              <div className={styles.langList}>
                {languages.map((lang) => (
                  <div key={lang.id} className={styles.langItem}>
                    <span className={styles.langName}>{lang.name}</span>
                    <span className={styles.langLevel}>{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* References */}
        {!hiddenSections.includes('references') && references.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.titleText}>References</span>
              <span className={styles.titleLine} />
            </h2>
            <div className={styles.refGrid}>
              {references.map((ref) => (
                <div key={ref.id} className={styles.refCard}>
                  <strong>{ref.name}</strong>
                  <p>{ref.title} at {ref.company}</p>
                  {ref.email && <span>{ref.email}</span>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
