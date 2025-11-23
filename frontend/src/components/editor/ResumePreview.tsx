import { ResumeContent } from '@/types';
import { templateComponents, ModernProTemplate } from '@/templates';
import styles from './ResumePreview.module.scss';

// Paper sizes in pixels (at 96 DPI)
const PAPER_SIZES = {
  letter: { width: 816, height: 1056 }, // 8.5" x 11" at 96 DPI
  a4: { width: 794, height: 1123 }, // 210mm x 297mm at 96 DPI
};

interface Props {
  content: ResumeContent;
  templateId: string;
  sectionOrder?: string[];
  hiddenSections?: string[];
  scale?: number;
  paperSize?: 'letter' | 'a4';
}

export default function ResumePreview({
  content,
  templateId,
  sectionOrder,
  hiddenSections,
  scale = 1,
  paperSize = 'letter',
}: Props) {
  const TemplateComponent = templateComponents[templateId] || ModernProTemplate;
  const dimensions = PAPER_SIZES[paperSize];

  return (
    <div className={styles.previewWrapper}>
      <div
        className={`${styles.paper} ${styles[paperSize]}`}
        style={{
          transform: `scale(${scale})`,
          width: dimensions.width,
          minHeight: dimensions.height,
        }}
      >
        <TemplateComponent
          content={content}
          sectionOrder={sectionOrder}
          hiddenSections={hiddenSections}
        />
      </div>
    </div>
  );
}
