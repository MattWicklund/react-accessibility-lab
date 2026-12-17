export interface AccessibilityFinding {
  id: string;
  status: 'pass' | 'fail' | 'info';
  title: string;
  description: string;
  selector?: string;
  impact?: string;
  wcagCriteria?: string[];
}
