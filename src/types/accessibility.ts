export interface AccessibilityReference {
  label: string;
  href: string;
}

export interface AccessibilityFinding {
  id: string;
  status: 'pass' | 'fail' | 'info';
  title: string;
  description: string;
  selector?: string;
  expectedBehavior?: string;
  impact?: string;
  recommendation?: string;
  verificationProcedure?: string;
  wcagCriteria?: string[];
  references?: AccessibilityReference[];
}
