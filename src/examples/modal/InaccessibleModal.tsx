import type { Ref } from 'react';
import { Box, Button, Typography } from '@mui/material';

import type { AccessibilityFinding } from '../../types/accessibility';
import ModalFeedback from './ModalFeedback';

interface InaccessibleModalProps {
  open: boolean;
  onClose: () => void;
  dialogRef: Ref<HTMLDivElement>;
  finding?: AccessibilityFinding;
}

const InaccessibleModal = ({ open, onClose, dialogRef, finding }: InaccessibleModalProps) => {
  if (!open) {
    return null;
  }

  return (
    <Box
      sx={{
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.56)',
        display: 'flex',
        inset: 0,
        justifyContent: 'center',
        position: 'fixed',
        zIndex: (theme) => theme.zIndex.modal,
      }}
    >
      <Box
        ref={dialogRef}
        sx={{
          backgroundColor: 'background.paper',
          borderRadius: 1,
          boxShadow: 24,
          maxWidth: 480,
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
          mx: 2,
          p: 3,
          width: '100%',
        }}
      >
        <Typography component="h3" variant="h5" gutterBottom>
          Inaccessible Modal
        </Typography>
        <Typography color="text.secondary">
          Try Tab, Shift + Tab and Escape. This overlay deliberately omits dialog semantics and
          focus management. Use either button below to exit.
        </Typography>
        <ModalFeedback finding={finding} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="contained" onClick={onClose}>
            Close
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default InaccessibleModal;
