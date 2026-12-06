import { useId, type Ref } from 'react';

import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from "@mui/material"


interface AccessibleModalProps {
    open: boolean;
    onClose: () => void;
  dialogRef: Ref<HTMLDivElement>;
}
const AccessibleModal = ({ open, onClose, dialogRef }: AccessibleModalProps) => {

const id = useId();
const titleId = `accessible-modal-title-${id}`;
const descriptionId = `accessible-modal-description-${id}`;

  return (
    <Dialog open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      slotProps={{ paper: { ref: dialogRef } }}
    >
      <DialogTitle id={titleId}>Accessible Modal</DialogTitle>
      <DialogContent>
        <DialogContentText id={descriptionId}>
          This modal is intentionally accessible. It provides
          proper focus management and keyboard navigation.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AccessibleModal;
