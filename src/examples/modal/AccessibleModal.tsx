import { useId, type Ref } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Typography,
} from '@mui/material';

import type { AccessibilityFinding } from '../../types/accessibility';
import ModalFeedback from './ModalFeedback';

interface AccessibleModalProps {
  open: boolean;
  onClose: () => void;
  dialogRef: Ref<HTMLDivElement>;
  finding?: AccessibilityFinding;
  priorFailure: boolean;
}

const AccessibleModal = ({
  open,
  onClose,
  dialogRef,
  finding,
  priorFailure,
}: AccessibleModalProps) => {
  const id = useId();
  const titleId = `accessible-modal-title-${id}`;
  const descriptionId = `accessible-modal-description-${id}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      slotProps={{ paper: { ref: dialogRef } }}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle id={titleId}>Accessible Modal</DialogTitle>
      <DialogContent>
        <DialogContentText id={descriptionId}>
          Try Tab until focus reaches Close, then Tab again. From Cancel, try Shift + Tab. Press
          Escape to dismiss, then reopen and try Close.
        </DialogContentText>
        <Typography component="p" variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Report settings: Network performance · Last 30 days
        </Typography>
        <ModalFeedback finding={finding} priorFailure={priorFailure} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AccessibleModal;
