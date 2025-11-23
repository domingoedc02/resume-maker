import { ResumeTemplate } from '@/types';

// Template component imports
import ModernProTemplate from './ModernPro';
import ExecutiveTemplate from './Executive';
import MinimalistTemplate from './Minimalist';
import TwoColumnModernTemplate from './TwoColumnModern';
import ATSFriendlyTemplate from './ATSFriendly';
import DeveloperTemplate from './Developer';
import CreativeTemplate from './Creative';
import TwoColumnClassicTemplate from './TwoColumnClassic';
import CompactTemplate from './Compact';
import ElegantTemplate from './Elegant';

// Re-export components
export {
  ModernProTemplate,
  ExecutiveTemplate,
  MinimalistTemplate,
  TwoColumnModernTemplate,
  ATSFriendlyTemplate,
  DeveloperTemplate,
  CreativeTemplate,
  TwoColumnClassicTemplate,
  CompactTemplate,
  ElegantTemplate,
};

// Template components map for dynamic rendering
export const templateComponents: Record<string, React.ComponentType<any>> = {
  'modern-pro': ModernProTemplate,
  'executive': ExecutiveTemplate,
  'minimalist': MinimalistTemplate,
  'two-column-modern': TwoColumnModernTemplate,
  'ats-friendly': ATSFriendlyTemplate,
  'developer': DeveloperTemplate,
  'creative': CreativeTemplate,
  'two-column-classic': TwoColumnClassicTemplate,
  'compact': CompactTemplate,
  'elegant': ElegantTemplate,
};

export const templates: ResumeTemplate[] = [
  {
    id: 'executive',
    name: 'Executive',
    description: 'Classic professional design perfect for senior positions',
    thumbnail: '/templates/executive.png',
    category: 'classic',
    isPremium: false,
  },
  {
    id: 'modern-pro',
    name: 'Modern Pro',
    description: 'Contemporary design with subtle navy accents',
    thumbnail: '/templates/modern-pro.png',
    category: 'modern',
    isPremium: false,
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean and simple with lots of whitespace',
    thumbnail: '/templates/minimalist.png',
    category: 'minimal',
    isPremium: false,
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Bold colors and unique layout for creative roles',
    thumbnail: '/templates/creative.png',
    category: 'creative',
    isPremium: false,
  },
  {
    id: 'two-column-classic',
    name: 'Two-Column Classic',
    description: 'Traditional two-column layout',
    thumbnail: '/templates/two-column-classic.png',
    category: 'classic',
    isPremium: false,
  },
  {
    id: 'two-column-modern',
    name: 'Two-Column Modern',
    description: 'Modern two-column with sidebar',
    thumbnail: '/templates/two-column-modern.png',
    category: 'modern',
    isPremium: false,
  },
  {
    id: 'ats-friendly',
    name: 'ATS-Friendly',
    description: 'Optimized for applicant tracking systems',
    thumbnail: '/templates/ats-friendly.png',
    category: 'professional',
    isPremium: false,
  },
  {
    id: 'developer',
    name: 'Developer',
    description: 'Tech-focused design with code-style elements',
    thumbnail: '/templates/developer.png',
    category: 'modern',
    isPremium: false,
  },
  {
    id: 'compact',
    name: 'Compact',
    description: 'Dense layout to fit more content',
    thumbnail: '/templates/compact.png',
    category: 'professional',
    isPremium: false,
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Sophisticated design with serif fonts',
    thumbnail: '/templates/elegant.png',
    category: 'classic',
    isPremium: false,
  },
];

export const getTemplate = (id: string): ResumeTemplate | undefined => {
  return templates.find((t) => t.id === id);
};

export const getTemplatesByCategory = (category: string): ResumeTemplate[] => {
  return templates.filter((t) => t.category === category);
};
