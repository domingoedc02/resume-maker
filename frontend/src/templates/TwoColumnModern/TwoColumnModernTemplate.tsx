import { ResumeContent } from '@/types';
import styles from './TwoColumnModernTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function TwoColumnModernTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        {/* Profile Section */}
        <div className={styles.profile}>
          <div className={styles.avatar}>
            {personalInfo.firstName?.charAt(0)}{personalInfo.lastName?.charAt(0)}
          </div>
          <h1 className={styles.name}>
            {personalInfo.firstName}<br />{personalInfo.lastName}
          </h1>
        </div>

        {/* Contact */}
        <div className={styles.sidebarSection}>
          <h2>Contact</h2>
          <div className={styles.contactList}>
            {personalInfo.email && (
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>✉</span>
                <span>{personalInfo.email}</span>
              </div>
            )}
            {personalInfo.phone && (
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>☎</span>
                <span>{personalInfo.phone}</span>
              </div>
            )}
            {personalInfo.location && (
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>📍</span>
                <span>{personalInfo.location}</span>
              </div>
            )}
            {personalInfo.linkedIn && (
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>in</span>
                <span>{personalInfo.linkedIn}</span>
              </div>
            )}
            {personalInfo.website && (
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>🌐</span>
                <span>{personalInfo.website}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skills */}
        {!hiddenSections.includes('skills') && skills.length > 0 && (
          <div className={styles.sidebarSection}>
            <h2>Skills</h2>
            <div className={styles.skillsList}>
              {skills.map((skill) => (
                <div key={skill.id} className={styles.skillItem}>
                  <span className={styles.skillName}>{skill.name}</span>
                  {skill.proficiency && (
                    <div className={styles.skillBar}>
                      <div
                        className={styles.skillLevel}
                        style={{
                          width: skill.proficiency === 'expert' ? '100%' :
                                 skill.proficiency === 'advanced' ? '80%' :
                                 skill.proficiency === 'intermediate' ? '60%' : '40%'
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {!hiddenSections.includes('languages') && languages.length > 0 && (
          <div className={styles.sidebarSection}>
            <h2>Languages</h2>
            <div className={styles.languageList}>
              {languages.map((lang) => (
                <div key={lang.id} className={styles.languageItem}>
                  <span>{lang.name}</span>
                  <span className={styles.proficiency}>{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certifications */}
        {!hiddenSections.includes('certifications') && certifications.length > 0 && (
          <div className={styles.sidebarSection}>
            <h2>Certifications</h2>
            <div className={styles.certList}>
              {certifications.map((cert) => (
                <div key={cert.id} className={styles.certItem}>
                  <div className={styles.certName}>{cert.name}</div>
                  <div className={styles.certIssuer}>{cert.issuer}</div>
                  {cert.issueDate && (
                    <div className={styles.certDate}>{formatDate(cert.issueDate)}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        {/* Summary */}
        {!hiddenSections.includes('summary') && personalInfo.summary && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>About Me</h2>
            <p className={styles.summary}>{personalInfo.summary}</p>
          </section>
        )}

        {/* Work Experience */}
        {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Experience</h2>
            <div className={styles.timeline}>
              {workExperience.map((exp) => (
                <div key={exp.id} className={styles.timelineItem}>
                  <div className={styles.timelineDot} />
                  <div className={styles.timelineContent}>
                    <div className={styles.timelineHeader}>
                      <h3>{exp.jobTitle}</h3>
                      <span className={styles.date}>
                        {formatDate(exp.startDate)} - {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                      </span>
                    </div>
                    <div className={styles.company}>
                      {exp.companyName}{exp.location && ` • ${exp.location}`}
                    </div>
                    <div className={styles.description} dangerouslySetInnerHTML={{ __html: exp.description }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {!hiddenSections.includes('education') && education.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Education</h2>
            <div className={styles.timeline}>
              {education.map((edu) => (
                <div key={edu.id} className={styles.timelineItem}>
                  <div className={styles.timelineDot} />
                  <div className={styles.timelineContent}>
                    <div className={styles.timelineHeader}>
                      <h3>{edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}</h3>
                      <span className={styles.date}>
                        {formatDate(edu.startDate)} - {edu.currentlyStudying ? 'Present' : formatDate(edu.endDate)}
                      </span>
                    </div>
                    <div className={styles.company}>
                      {edu.institution}{edu.location && ` • ${edu.location}`}
                    </div>
                    {edu.description && <p className={styles.description}>{edu.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {!hiddenSections.includes('projects') && projects.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Projects</h2>
            <div className={styles.projectGrid}>
              {projects.map((project) => (
                <div key={project.id} className={styles.projectCard}>
                  <h3>
                    {project.name}
                    {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer"> ↗</a>}
                  </h3>
                  <p>{project.description}</p>
                  {project.technologies && project.technologies.length > 0 && (
                    <div className={styles.techTags}>
                      {project.technologies.map((tech, i) => (
                        <span key={i} className={styles.techTag}>{tech}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* References */}
        {!hiddenSections.includes('references') && references.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>References</h2>
            <div className={styles.referenceGrid}>
              {references.map((ref) => (
                <div key={ref.id} className={styles.referenceCard}>
                  <h3>{ref.name}</h3>
                  <p className={styles.refTitle}>{ref.title} at {ref.company}</p>
                  {ref.email && <p className={styles.refContact}>{ref.email}</p>}
                  {ref.phone && <p className={styles.refContact}>{ref.phone}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
