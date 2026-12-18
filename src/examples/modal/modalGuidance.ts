import type { AccessibilityFinding } from '../../types/accessibility';

type FindingGuidance = Pick<
  AccessibilityFinding,
  'expectedBehavior' | 'recommendation' | 'verificationProcedure' | 'references'
>;

const modalReference = {
  label: 'W3C Modal Dialog Pattern',
  href: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
};

export const modalGuidance = {
  focus: {
    expectedBehavior:
      'When the dialog opens, focus should be placed on an appropriate element within it.',
    recommendation:
      'Use MUI Dialog with its default focus management enabled, or explicitly manage initial focus in a custom implementation.',
    verificationProcedure: 'Open the dialog using the keyboard and inspect document.activeElement.',
    references: [modalReference],
  },

  semantics: {
    expectedBehavior:
      'The dialog should expose its role, modal state and accessible name. This demonstration also includes a short programmatic description.',
    recommendation:
      'Use dialog semantics and associate the visible title through aria-labelledby. Use aria-describedby when a concise description helps explain the dialog.',
    verificationProcedure:
      'Inspect the rendered DOM and accessibility tree, then confirm the dialog is announced meaningfully by a screen reader.',
    references: [modalReference],
  },

  tab: {
    expectedBehavior: 'Sequential keyboard navigation should remain within the open modal.',
    recommendation:
      'Use a reliable focus-containment implementation and avoid disabling MUI Dialog focus enforcement.',
    verificationProcedure:
      'Press Tab and Shift + Tab repeatedly, including at the first and last interactive elements.',
    references: [modalReference],
  },

  escape: {
    expectedBehavior: 'Pressing Escape should dismiss this modal.',
    recommendation:
      'Enable keyboard dismissal and ensure the dialog close handler updates its open state.',
    verificationProcedure: 'Open the dialog, press Escape and confirm that it closes.',
    references: [modalReference],
  },

  restoration: {
    expectedBehavior: 'After this dialog closes, focus should return to its opening button.',
    recommendation:
      'Preserve the trigger element and restore focus after dismissal. Avoid disabling MUI Dialog focus restoration.',
    verificationProcedure:
      'Dismiss the dialog and confirm that document.activeElement is the original trigger.',
    references: [modalReference],
  },
} satisfies Record<string, FindingGuidance>;
