import { Outlet, Link } from 'react-router-dom';
import ThemeToggle from '@/components/common/ThemeToggle';
import styles from './AuthLayout.module.scss';

export default function AuthLayout() {
  return (
    <div className={styles.authLayout}>
      {/* Left side - Branding */}
      <div className={styles.brandingSide}>
        <div className={styles.brandingContent}>
          <Link to="/" className={styles.logo}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="8" fill="currentColor" />
              <path
                d="M10 12h20v2H10v-2zm0 7h20v2H10v-2zm0 7h14v2H10v-2z"
                fill="white"
              />
            </svg>
            <span>ResumeMaker</span>
          </Link>
          <h1 className={styles.headline}>
            Create professional resumes that stand out
          </h1>
          <p className={styles.subheadline}>
            Build beautiful, ATS-friendly resumes in minutes with our easy-to-use
            builder and professional templates.
          </p>
          <div className={styles.features}>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✨</span>
              <span>10+ Professional Templates</span>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>📄</span>
              <span>Export to PDF & DOCX</span>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>🔗</span>
              <span>Share with Custom Links</span>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>💾</span>
              <span>Auto-save & Version History</span>
            </div>
          </div>
        </div>
        <div className={styles.decorativeShapes}>
          <div className={styles.shape1} />
          <div className={styles.shape2} />
          <div className={styles.shape3} />
        </div>
      </div>

      {/* Right side - Auth Form */}
      <div className={styles.formSide}>
        <div className={styles.themeToggleWrapper}>
          <ThemeToggle />
        </div>
        <div className={styles.formContainer}>
          <Outlet />
        </div>
        <p className={styles.copyright}>
          © {new Date().getFullYear()} ResumeMaker. All rights reserved.
        </p>
      </div>
    </div>
  );
}
