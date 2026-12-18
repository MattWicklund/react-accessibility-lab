import { Box, Typography } from '@mui/material';

import type { AccessibilityFinding } from '../../types/accessibility';

interface ModalFeedbackProps {
  finding?: AccessibilityFinding;
  priorFailure: boolean;
}

const ModalFeedback = ({ finding, priorFailure }: ModalFeedbackProps) => (
  <Box role="status" sx={{ mt: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
    <Typography variant="caption" color="text.secondary">
      Latest keyboard or DOM observation
    </Typography>
    <Typography
      variant="body2"
      color={
        finding?.status === 'fail'
          ? 'error.main'
          : finding?.status === 'pass'
            ? 'success.main'
            : 'text.primary'
      }
    >
      {finding
        ? `${finding.status === 'pass' ? 'Passed' : finding.status === 'fail' ? 'Failed' : 'Info'}: `
        : ''}
      {finding?.title ?? 'Waiting for interaction.'}
    </Typography>
    {priorFailure && (
      <Typography variant="body2" color="error.main" sx={{ mt: 1 }}>
        Overall result: Failed. A previous focus escape or incorrect wrap remains in the audit.
      </Typography>
    )}
    <Typography variant="caption" color="text.secondary">
      Full findings are available after dismissal.
    </Typography>
  </Box>
);

export default ModalFeedback;
