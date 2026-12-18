import { useId, type Ref } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';

import type { AccessibilityFinding } from '../../types/accessibility';
import ModalFeedback from './ModalFeedback';

interface AccessibleModalProps {
  open: boolean;
  onClose: () => void;
  dialogRef: Ref<HTMLDivElement>;
  finding?: AccessibilityFinding;
}

const AccessibleModal = ({ open, onClose, dialogRef, finding }: AccessibleModalProps) => {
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
          Try Tab, Shift + Tab and Escape. Focus should stay within this dialog until it is
          dismissed.
        </DialogContentText>
        <ModalFeedback finding={finding} />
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
