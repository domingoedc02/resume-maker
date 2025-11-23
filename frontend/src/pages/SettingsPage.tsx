import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { userService } from '@/services/userService';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import styles from './SettingsPage.module.scss';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    jobTitle: user?.jobTitle || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const updatedUser = await userService.uploadAvatar(file);
      setUser(updatedUser);
      toast.success('Profile picture updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setIsUploadingAvatar(false);
      // Reset input so same file can be selected again
      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
    }
  };

  const handleProfileSave = async () => {
    setIsLoading(true);
    try {
      const updatedUser = await userService.updateProfile(profileData);
      setUser(updatedUser);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await userService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    try {
      await userService.deleteAccount();
      logout();
      navigate('/login');
      toast.success('Account deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = () => {
    const first = user?.firstName?.[0] || '';
    const last = user?.lastName?.[0] || '';
    return (first + last).toUpperCase() || '?';
  };

  return (
    <div className={styles.settings}>
      <h1>Settings</h1>

      <div className={styles.container}>
        <nav className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'profile' ? styles.active : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'password' ? styles.active : ''}`}
            onClick={() => setActiveTab('password')}
          >
            Password
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'danger' ? styles.active : ''}`}
            onClick={() => setActiveTab('danger')}
          >
            Danger Zone
          </button>
        </nav>

        <div className={styles.content}>
          {activeTab === 'profile' && (
            <div className={styles.section}>
              <h2>Profile Information</h2>
              <p>Update your personal information</p>

              {/* Avatar Upload Section */}
              <div className={styles.avatarSection}>
                <div className={styles.avatarWrapper}>
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={`${user.firstName} ${user.lastName}`}
                      className={styles.avatar}
                    />
                  ) : (
                    <div className={styles.avatarPlaceholder}>
                      {getInitials()}
                    </div>
                  )}
                  {isUploadingAvatar && (
                    <div className={styles.avatarLoading}>
                      <div className={styles.spinner} />
                    </div>
                  )}
                </div>
                <div className={styles.avatarActions}>
                  <input
                    type="file"
                    ref={avatarInputRef}
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className={styles.avatarInput}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                  >
                    {isUploadingAvatar ? 'Uploading...' : 'Change Photo'}
                  </Button>
                  <span className={styles.avatarHint}>JPG, PNG or GIF. Max 5MB.</span>
                </div>
              </div>

              <div className={styles.form}>
                <div className={styles.row}>
                  <Input
                    label="First Name"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                  />
                  <Input
                    label="Last Name"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                  />
                </div>
                <Input
                  label="Email"
                  value={user?.email || ''}
                  disabled
                  hint="Email cannot be changed"
                />
                <Input
                  label="Job Title"
                  value={profileData.jobTitle}
                  onChange={(e) => setProfileData({ ...profileData, jobTitle: e.target.value })}
                  placeholder="e.g., Software Engineer"
                />
                <Button onClick={handleProfileSave} loading={isLoading}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'password' && (
            <div className={styles.section}>
              <h2>Change Password</h2>
              <p>Update your password to keep your account secure</p>
              <div className={styles.form}>
                <Input
                  label="Current Password"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                />
                <Input
                  label="New Password"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  hint="Must be at least 8 characters"
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                />
                <Button onClick={handlePasswordChange} loading={isLoading}>
                  Change Password
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'danger' && (
            <div className={styles.section}>
              <h2>Danger Zone</h2>
              <p>Irreversible actions for your account</p>
              <div className={styles.dangerBox}>
                <div>
                  <h3>Delete Account</h3>
                  <p>Once you delete your account, there is no going back. All your data will be permanently removed.</p>
                </div>
                <Button variant="danger" onClick={handleDeleteAccount} loading={isLoading}>
                  Delete Account
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
