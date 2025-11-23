import { ResumeContent } from '@/types';
import styles from './ElegantTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function ElegantTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages, references } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      {/* Elegant Header with decorative elements */}
      <header className={styles.header}>
        <div className={styles.decorTop} />
        <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        <div className={styles.divider}>
          <span className={styles.diamond}>◆</span>
        </div>
        <div className={styles.contact}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
        <div className={styles.links}>
          {personalInfo.linkedIn && <a href={personalInfo.linkedIn}>LinkedIn</a>}
          {personalInfo.website && <a href={personalInfo.website}>Portfolio</a>}
        </div>
      </header>

      {/* Summary */}
      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <p className={styles.summary}>{personalInfo.summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            Professional Experience
            <span className={styles.titleDecor}>❧</span>
          </h2>
          {workExperience.map((exp) => (
            <div key={exp.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <h3>{exp.jobTitle}</h3>
                <span className={styles.date}>
                  {formatDate(exp.startDate)} — {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                </span>
              </div>
              <p className={styles.organization}>
                {exp.companyName}{exp.location && ` · ${exp.location}`}
              </p>
              <div className={styles.description} dangerouslySetInnerHTML={{ __html: exp.description }} />
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {!hiddenSections.includes('education') && education.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            Education
            <span className={styles.titleDecor}>❧</span>
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <h3>{edu.degree}{edu.fieldOfStudy && ` in ${edu.fieldOfStudy}`}</h3>
                <span className={styles.date}>
                  {formatDate(edu.endDate) || (edu.currentlyStudying ? 'Present' : '')}
                </span>
              </div>
              <p className={styles.organization}>{edu.institution}</p>
              {edu.description && <p className={styles.eduDesc}>{edu.description}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {!hiddenSections.includes('skills') && skills.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            Areas of Expertise
            <span className={styles.titleDecor}>❧</span>
          </h2>
          <div className={styles.skillsWrap}>
            {skills.map((skill, index) => (
              <span key={skill.id}>
                {skill.name}
                {index < skills.length - 1 && <span className={styles.skillSep}> · </span>}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {!hiddenSections.includes('projects') && projects.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            Notable Projects
            <span className={styles.titleDecor}>❧</span>
          </h2>
          {projects.map((project) => (
            <div key={project.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <h3>
                  {project.name}
                  {project.url && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer" className={styles.projectLink}>
                      View Project →
                    </a>
                  )}
                </h3>
              </div>
              <p className={styles.projectDesc}>{project.description}</p>
              {project.technologies && project.technologies.length > 0 && (
                <p className={styles.techUsed}>
                  <em>Technologies:</em> {project.technologies.join(', ')}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {!hiddenSections.includes('certifications') && certifications.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            Certifications
            <span className={styles.titleDecor}>❧</span>
          </h2>
          <div className={styles.certList}>
            {certifications.map((cert) => (
              <div key={cert.id} className={styles.certItem}>
                <strong>{cert.name}</strong>
                <span className={styles.certIssuer}>{cert.issuer}</span>
                {cert.issueDate && <span className={styles.certDate}>{formatDate(cert.issueDate)}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Languages */}
      {!hiddenSections.includes('languages') && languages.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            Languages
            <span className={styles.titleDecor}>❧</span>
          </h2>
          <div className={styles.langList}>
            {languages.map((lang) => (
              <div key={lang.id} className={styles.langItem}>
                <span className={styles.langName}>{lang.name}</span>
                <span className={styles.langProf}>{lang.proficiency}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* References */}
      {!hiddenSections.includes('references') && references.length > 0 && (
        <section className={styles.section}>
          <h2>
            <span className={styles.titleDecor}>❧</span>
            References
            <span className={styles.titleDecor}>❧</span>
          </h2>
          <div className={styles.refGrid}>
            {references.map((ref) => (
              <div key={ref.id} className={styles.refCard}>
                <strong>{ref.name}</strong>
                <p>{ref.title}</p>
                <p className={styles.refCompany}>{ref.company}</p>
                {ref.email && <span className={styles.refContact}>{ref.email}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer decoration */}
      <div className={styles.footer}>
        <span className={styles.diamond}>◆</span>
      </div>
    </div>
  );
}
