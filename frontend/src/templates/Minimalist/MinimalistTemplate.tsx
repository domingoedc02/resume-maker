import { ResumeContent } from '@/types';
import styles from './MinimalistTemplate.module.scss';

interface Props {
  content: ResumeContent;
  sectionOrder?: string[];
  hiddenSections?: string[];
}

export default function MinimalistTemplate({ content, hiddenSections = [] }: Props) {
  const { personalInfo, workExperience, education, skills, projects, certifications, languages } = content;

  const formatDate = (date?: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.resume}>
      <header className={styles.header}>
        <h1>{personalInfo.firstName} {personalInfo.lastName}</h1>
        <div className={styles.contact}>
          {[personalInfo.email, personalInfo.phone, personalInfo.location, personalInfo.linkedIn, personalInfo.website]
            .filter(Boolean)
            .join(' · ')}
        </div>
      </header>

      {!hiddenSections.includes('summary') && personalInfo.summary && (
        <section className={styles.section}>
          <p className={styles.summary}>{personalInfo.summary}</p>
        </section>
      )}

      {!hiddenSections.includes('workExperience') && workExperience.length > 0 && (
        <section className={styles.section}>
          <h2>Experience</h2>
          {workExperience.map((exp) => (
            <div key={exp.id} className={styles.entry}>
              <div className={styles.entryTop}>
                <span className={styles.title}>{exp.jobTitle}</span>
                <span className={styles.date}>
                  {formatDate(exp.startDate)} – {exp.currentlyWorking ? 'Present' : formatDate(exp.endDate)}
                </span>
              </div>
              <div className={styles.subtitle}>{exp.companyName}</div>
              <div className={styles.content} dangerouslySetInnerHTML={{ __html: exp.description }} />
            </div>
          ))}
        </section>
      )}

      {!hiddenSections.includes('education') && education.length > 0 && (
        <section className={styles.section}>
          <h2>Education</h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entry}>
              <div className={styles.entryTop}>
                <span className={styles.title}>{edu.degree}{edu.fieldOfStudy && `, ${edu.fieldOfStudy}`}</span>
                <span className={styles.date}>{formatDate(edu.endDate)}</span>
              </div>
              <div className={styles.subtitle}>{edu.institution}</div>
            </div>
          ))}
        </section>
      )}

      {!hiddenSections.includes('skills') && skills.length > 0 && (
        <section className={styles.section}>
          <h2>Skills</h2>
          <div className={styles.skillList}>
            {skills.map((skill) => skill.name).join(' · ')}
          </div>
        </section>
      )}

      {!hiddenSections.includes('projects') && projects.length > 0 && (
        <section className={styles.section}>
          <h2>Projects</h2>
          {projects.map((project) => (
            <div key={project.id} className={styles.entry}>
              <div className={styles.entryTop}>
                <span className={styles.title}>{project.name}</span>
                {project.url && <a href={project.url} className={styles.link}>↗</a>}
              </div>
              <p className={styles.content}>{project.description}</p>
            </div>
          ))}
        </section>
      )}

      {!hiddenSections.includes('certifications') && certifications.length > 0 && (
        <section className={styles.section}>
          <h2>Certifications</h2>
          <div className={styles.simpleList}>
            {certifications.map((cert) => (
              <div key={cert.id}>{cert.name} – {cert.issuer}</div>
            ))}
          </div>
        </section>
      )}

      {!hiddenSections.includes('languages') && languages.length > 0 && (
        <section className={styles.section}>
          <h2>Languages</h2>
          <div className={styles.skillList}>
            {languages.map((lang) => `${lang.name} (${lang.proficiency})`).join(' · ')}
          </div>
        </section>
      )}
    </div>
  );
}
