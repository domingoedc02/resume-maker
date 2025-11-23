import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';
import styles from './AuthPages.module.scss';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const { user, setUser } = useAuthStore();
  const [isVerifying, setIsVerifying] = useState(!!token);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const hasVerified = useRef(false);

  useEffect(() => {
    if (token && !hasVerified.current) {
      hasVerified.current = true;
      verifyEmail(token);
    }
  }, [token]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const verifyEmail = async (verifyToken: string) => {
    setIsVerifying(true);
    try {
      await authService.verifyEmail(verifyToken);
      setVerificationStatus('success');
      if (user) {
        setUser({ ...user, emailVerified: true });
      }
      toast.success('Email verified successfully!');
      setTimeout(() => {
        navigate(user?.onboardingCompleted ? '/dashboard' : '/onboarding');
      }, 2000);
    } catch (error: any) {
      setVerificationStatus('error');
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    const resendEmail = email || user?.email;
    if (!resendEmail) {
      toast.error('No email address provided');
      return;
    }

    setIsResending(true);
    try {
      await authService.resendVerification(resendEmail);
      toast.success('Verification email sent!');
      setResendCooldown(60);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend email');
    } finally {
      setIsResending(false);
    }
  };

  if (isVerifying) {
    return (
      <div className={styles.authPage}>
        <div className={styles.successMessage}>
          <div className={styles.successIcon} style={{ background: '#dbeafe' }}>
            <svg className="animate-spin" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
            </svg>
          </div>
          <h2>Verifying your email...</h2>
          <p>Please wait while we verify your email address.</p>
        </div>
      </div>
    );
  }

  if (verificationStatus === 'success') {
    return (
      <div className={styles.authPage}>
        <div className={styles.successMessage}>
          <div className={styles.successIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2>Email Verified!</h2>
          <p>Your email has been verified successfully. Redirecting you...</p>
        </div>
      </div>
    );
  }

  if (verificationStatus === 'error') {
    return (
      <div className={styles.authPage}>
        <div className={styles.successMessage}>
          <div className={styles.successIcon} style={{ background: '#fee2e2' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2>Verification Failed</h2>
          <p>The verification link is invalid or has expired.</p>
          <Button onClick={handleResend} loading={isResending} disabled={resendCooldown > 0}>
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Verification Email'}
          </Button>
        </div>
        <div className={styles.backToLogin}>
          <Link to="/login">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  // Waiting for verification (no token provided)
  return (
    <div className={styles.authPage}>
      <div className={styles.successMessage}>
        <div className={styles.successIcon} style={{ background: '#dbeafe' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <h2>Verify your email</h2>
        <p>
          We've sent a verification email to{' '}
          <strong>{email || user?.email || 'your email address'}</strong>.
          Click the link in the email to verify your account.
        </p>
        <div className={styles.resendLink}>
          <p>Didn't receive the email?</p>
          <button
            onClick={handleResend}
            disabled={isResending || resendCooldown > 0}
          >
            {isResending
              ? 'Sending...'
              : resendCooldown > 0
              ? `Resend in ${resendCooldown}s`
              : 'Click to resend'}
          </button>
        </div>
      </div>
      <div className={styles.backToLogin}>
        <Link to="/login">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to login
        </Link>
      </div>
    </div>
  );
}
