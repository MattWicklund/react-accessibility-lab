import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
  typography: {
    fontFamily: 'system-ui, sans-serif',
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': {
          outline: '3px solid #90caf9',
          outlineOffset: 3,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          minHeight: 44,
          '&.Mui-focusVisible': {
            outline: '3px solid #90caf9',
            outlineOffset: 3,
          },
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
});

export default theme;
