export interface CheckResult {
  status: 'pass' | 'warning' | 'fail';
  message: string;
  value?: string;
}

export interface ScanChecks {
  title: CheckResult;
  metaDescription: CheckResult;
  viewport: CheckResult;
  canonical: CheckResult;
  robots: CheckResult;
  charset: CheckResult;
  language: CheckResult;
  ogTitle: CheckResult;
  ogDescription: CheckResult;
  ogImage: CheckResult;
  ogUrl: CheckResult;
  ogType: CheckResult;
  twitterCard: CheckResult;
  twitterTitle: CheckResult;
  twitterDescription: CheckResult;
  twitterImage: CheckResult;
  h1Presence: CheckResult;
  h1Multiple: CheckResult;
  headingHierarchy: CheckResult;
  https: CheckResult;
  structuredData: CheckResult;
  imageAlts: CheckResult;
  pageLoadTime: CheckResult;
  pageSize: CheckResult;
}

export interface ScanData {
  url: string;
  scannedAt: string;
  score: number;
  rating: string;
  checks: ScanChecks;
}

export interface ScanResponse {
  success: boolean;
  data?: ScanData;
  error?: string;
}

export interface CheckCategory {
  label: string;
  icon: string;
  keys: (keyof ScanChecks)[];
}

export const CHECK_CATEGORIES: CheckCategory[] = [
  {
    label: 'Basic Meta Tags',
    icon: '🏷️',
    keys: ['title', 'metaDescription', 'viewport', 'canonical', 'robots', 'charset', 'language'],
  },
  {
    label: 'Open Graph',
    icon: '📣',
    keys: ['ogTitle', 'ogDescription', 'ogImage', 'ogUrl', 'ogType'],
  },
  {
    label: 'Twitter Card',
    icon: '🐦',
    keys: ['twitterCard', 'twitterTitle', 'twitterDescription', 'twitterImage'],
  },
  {
    label: 'Content Structure',
    icon: '📐',
    keys: ['h1Presence', 'h1Multiple', 'headingHierarchy'],
  },
  {
    label: 'Technical SEO',
    icon: '⚙️',
    keys: ['https', 'structuredData', 'imageAlts'],
  },
  {
    label: 'Performance',
    icon: '⚡',
    keys: ['pageLoadTime', 'pageSize'],
  },
];

export const CHECK_LABELS: Record<keyof ScanChecks, string> = {
  title: 'Page Title',
  metaDescription: 'Meta Description',
  viewport: 'Viewport Tag',
  canonical: 'Canonical URL',
  robots: 'Robots Meta',
  charset: 'Charset',
  language: 'Language Attribute',
  ogTitle: 'OG Title',
  ogDescription: 'OG Description',
  ogImage: 'OG Image',
  ogUrl: 'OG URL',
  ogType: 'OG Type',
  twitterCard: 'Twitter Card',
  twitterTitle: 'Twitter Title',
  twitterDescription: 'Twitter Description',
  twitterImage: 'Twitter Image',
  h1Presence: 'H1 Tag',
  h1Multiple: 'Multiple H1s',
  headingHierarchy: 'Heading Hierarchy',
  https: 'HTTPS',
  structuredData: 'Structured Data',
  imageAlts: 'Image Alt Tags',
  pageLoadTime: 'Page Load Time',
  pageSize: 'Page Size',
};
