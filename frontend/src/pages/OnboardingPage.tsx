import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { userService } from '@/services/userService';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import styles from './OnboardingPage.module.scss';

const steps = [
  { id: 1, title: 'Welcome', description: 'Let\'s get you set up' },
  { id: 2, title: 'Profile', description: 'Tell us about yourself' },
  { id: 3, title: 'First Resume', description: 'Create your first resume' },
  { id: 4, title: 'Tour', description: 'Quick overview' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    jobTitle: user?.jobTitle || '',
  });

  const handleNext = async () => {
    if (currentStep === 2 && profileData.jobTitle) {
      // Save profile
      try {
        const updatedUser = await userService.updateProfile({
          firstName: user!.firstName,
          lastName: user!.lastName,
          jobTitle: profileData.jobTitle,
        });
        setUser(updatedUser);
      } catch (error) {
        // Continue anyway
      }
    }

    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      setIsLoading(true);
      try {
        await userService.completeOnboarding();
        setUser({ ...user!, onboardingCompleted: true });
        toast.success('Welcome to ResumeMaker!');
        navigate('/dashboard');
      } catch (error) {
        toast.error('Something went wrong');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSkip = async () => {
    setIsLoading(true);
    try {
      await userService.completeOnboarding();
      setUser({ ...user!, onboardingCompleted: true });
      navigate('/dashboard');
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.onboarding}>
      {/* Progress */}
      <div className={styles.progress}>
        {steps.map((step) => (
          <div
            key={step.id}
            className={`${styles.progressStep} ${currentStep >= step.id ? styles.active : ''}`}
          >
            <div className={styles.progressDot}>{step.id}</div>
            <span>{step.title}</span>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className={styles.content}>
        {currentStep === 1 && (
          <div className={styles.step}>
            <div className={styles.welcomeIcon}>
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <h1>Welcome to ResumeMaker!</h1>
            <p>
              We're excited to help you create professional resumes that stand out.
              Let's get your account set up in just a few steps.
            </p>
          </div>
        )}

        {currentStep === 2 && (
          <div className={styles.step}>
            <h1>Tell us about yourself</h1>
            <p>This helps us personalize your experience.</p>
            <div className={styles.form}>
              <Input
                label="Current Job Title"
                placeholder="e.g., Software Engineer, Product Manager"
                value={profileData.jobTitle}
                onChange={(e) => setProfileData({ ...profileData, jobTitle: e.target.value })}
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className={styles.step}>
            <h1>Ready to create your first resume?</h1>
            <p>
              You can start from scratch or import an existing resume.
              Don't worry, you can always change templates later.
            </p>
            <div className={styles.options}>
              <div className={styles.option}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
                <h3>Start Fresh</h3>
                <p>Create a new resume from scratch</p>
              </div>
              <div className={styles.option}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <h3>Import PDF</h3>
                <p>Upload an existing resume</p>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className={styles.step}>
            <h1>You're all set!</h1>
            <p>Here's a quick overview of what you can do:</p>
            <ul className={styles.features}>
              <li>
                <span className={styles.featureIcon}>📝</span>
                <div>
                  <strong>Create & Edit</strong>
                  <p>Build beautiful resumes with our drag-and-drop editor</p>
                </div>
              </li>
              <li>
                <span className={styles.featureIcon}>🎨</span>
                <div>
                  <strong>Choose Templates</strong>
                  <p>Pick from 10+ professional templates</p>
                </div>
              </li>
              <li>
                <span className={styles.featureIcon}>📤</span>
                <div>
                  <strong>Export</strong>
                  <p>Download as PDF or DOCX</p>
                </div>
              </li>
              <li>
                <span className={styles.featureIcon}>🔗</span>
                <div>
                  <strong>Share</strong>
                  <p>Get a custom link to share your resume</p>
                </div>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button className={styles.skipButton} onClick={handleSkip}>
          Skip for now
        </button>
        <Button onClick={handleNext} loading={isLoading}>
          {currentStep === steps.length ? 'Get Started' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}
