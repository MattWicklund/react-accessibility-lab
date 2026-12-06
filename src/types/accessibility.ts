export interface AccessibilityFinding {
  id: string;
  status: 'pass' | 'fail' | 'info';
  title: string;
  description: string;
  impact?: string;
  wcagCriteria?: string[];
}
