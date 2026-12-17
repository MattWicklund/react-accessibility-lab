import type { AccessibilityFinding } from '../types/accessibility';

export const upsertFinding = (
    findings: AccessibilityFinding[],
    finding: AccessibilityFinding
): AccessibilityFinding[] => {
  const existingFindingIndex = findings.findIndex(
    (f) => f.id === finding.id
  );

  if (existingFindingIndex !== -1) {
    // Update existing finding
    const updatedFindings = [...findings];
    updatedFindings[existingFindingIndex] = finding;
    return updatedFindings;
  } else {
    // Add new finding
    return [...findings, finding];
  }
};
