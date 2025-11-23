// ResumeMaker Type Definitions

// ==========================================
// API Response Types
// ==========================================

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  timestamp: string;
}

// ==========================================
// User Types
// ==========================================

export type AccountTier = 'BETA' | 'FREE' | 'PREMIUM';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  profilePicture?: string;
  jobTitle?: string;
  accountTier: AccountTier;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

// ==========================================
// Resume Types
// ==========================================

export type PaperSize = 'A4' | 'LETTER';

export type SkillDisplayType = 'simple' | 'categorized' | 'proficiency';
export type ProficiencyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedIn?: string;
  website?: string;
  summary?: string;
}

export interface WorkExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  location?: string;
  startDate: string;
  endDate?: string;
  currentlyWorking: boolean;
  description: string; // Rich text HTML
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  currentlyStudying: boolean;
  description?: string;
}

export interface Skill {
  id: string;
  name: string;
  category?: string;
  proficiency?: ProficiencyLevel;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  url?: string;
  startDate?: string;
  endDate?: string;
  technologies?: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency: 'basic' | 'conversational' | 'professional' | 'fluent' | 'native';
}

export interface Reference {
  id: string;
  name: string;
  title: string;
  company: string;
  email?: string;
  phone?: string;
  relationship?: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string; // Rich text HTML
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  workExperience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  skillDisplayType: SkillDisplayType;
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  references: Reference[];
  customSections: CustomSection[];
}

export interface ResumeUser {
  id: string;
  firstName: string;
  lastName: string;
}

export interface Resume {
  id: string;
  name: string;
  templateId: string;
  paperSize: PaperSize;
  isPublic: boolean;
  publicSlug?: string;
  allowDownload: boolean;
  isComplete: boolean;
  currentStep: number;
  content: ResumeContent;
  sectionOrder: string[];
  hiddenSections: string[];
  folderId?: string;
  tags: Tag[];
  user?: ResumeUser;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeVersion {
  id: string;
  versionNumber: number;
  content: ResumeContent;
  templateId: string;
  createdAt: string;
}

// ==========================================
// Folder & Tag Types
// ==========================================

export interface Folder {
  id: string;
  name: string;
  resumeCount?: number;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

// ==========================================
// Template Types
// ==========================================

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: 'classic' | 'modern' | 'creative' | 'professional' | 'minimal';
  isPremium: boolean;
}

// ==========================================
// Form Types
// ==========================================

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface ForgotPasswordForm {
  email: string;
}

export interface ResetPasswordForm {
  token: string;
  password: string;
}

// ==========================================
// Editor Types
// ==========================================

export type EditorSection =
  | 'personalInfo'
  | 'summary'
  | 'workExperience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'references'
  | 'customSections';

export interface EditorState {
  activeSection: EditorSection;
  isDragging: boolean;
  hasUnsavedChanges: boolean;
  lastSavedAt?: string;
}

// ==========================================
// Notification Types
// ==========================================

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}
