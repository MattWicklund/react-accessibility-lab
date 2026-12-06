import type { Ref } from 'react';
import { Box, Button, Typography } from '@mui/material';

interface InaccessibleModalProps {
  open: boolean;
  onClose: () => void;
  dialogRef: Ref<HTMLDivElement>;
}

const InaccessibleModal = ({ open, onClose, dialogRef }: InaccessibleModalProps) => {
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
        zIndex: 1300,
      }}
    >
      <Box
        ref={dialogRef}
        sx={{
          backgroundColor: 'background.paper',
          borderRadius: 1,
          boxShadow: 24,
          maxWidth: 480,
          mx: 2,
          p: 3,
          width: '100%',
        }}
      >
        <Typography component="h2" variant="h5" gutterBottom>
          Inaccessible Modal
        </Typography>
        <Typography color="text.secondary">
          This overlay has no dialog semantics or focus management. The keyboard
          focus stays on the page behind it, and Escape does not close it.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button onClick={onClose}>Close</Button>
        </Box>
      </Box>
    </Box>
  );
};

export default InaccessibleModal;
