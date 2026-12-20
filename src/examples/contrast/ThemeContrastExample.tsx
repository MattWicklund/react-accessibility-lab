import { useId, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Alert, Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { createTheme, ThemeProvider, type Theme } from '@mui/material/styles';

import { evaluateTextContrast } from '../../utils/colorContrast';

const lightText = '#333333';
const darkText = '#e5e5e5';
const lightSurface = '#ffffff';
const darkSurface = '#121212';

const lightTheme = createTheme({
  palette: { mode: 'light', text: { primary: lightText }, background: { paper: lightSurface } },
});

const darkBrokenTheme = createTheme({
  palette: { mode: 'dark', text: { primary: lightText }, background: { paper: darkSurface } },
});

const darkFixedTheme = createTheme({
  palette: { mode: 'dark', text: { primary: darkText }, background: { paper: darkSurface } },
});

type Reading = NonNullable<ReturnType<typeof evaluateTextContrast>>;

const inspectPreview = (surface: HTMLDivElement, text: HTMLParagraphElement) => {
  const { backgroundColor } = window.getComputedStyle(surface);
  const { color, fontSize, fontWeight } = window.getComputedStyle(text);
  const size = fontSize.endsWith('px') ? parseFloat(fontSize) : NaN;
  const weight = fontWeight === 'normal' ? 400 : Number(fontWeight);

  return evaluateTextContrast(color, backgroundColor, size, weight);
};

interface ThemePreviewProps {
  mode: 'Light' | 'Dark';
  theme: Theme;
  surfaceRef: RefObject<HTMLDivElement | null>;
  textRef: RefObject<HTMLParagraphElement | null>;
  reading: Reading | null;
}

const ThemePreview = ({ mode, theme, surfaceRef, textRef, reading }: ThemePreviewProps) => (
  <Box
    role="group"
    aria-label={`${mode} mode contrast`}
    sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2, minWidth: 0 }}
  >
    <Stack spacing={2}>
      <Typography component="h4" variant="subtitle1" sx={{ fontWeight: 650 }}>
        {mode} mode
      </Typography>
      <ThemeProvider theme={theme}>
        <Box
          ref={surfaceRef}
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 1,
            p: 2.5,
            minHeight: 104,
            overflowWrap: 'anywhere',
          }}
        >
          <Typography
            ref={textRef}
            component="p"
            sx={{ color: 'text.primary', fontSize: '16px', fontWeight: 400, lineHeight: 1.6 }}
          >
            Your network report is ready to review.
          </Typography>
        </Box>
      </ThemeProvider>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <Typography variant="h5" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          {reading ? `${reading.ratio.toFixed(2)}:1` : 'Not measured'}
        </Typography>
        {reading && (
          <Chip
            size="small"
            variant="outlined"
            color={reading.passesAA ? 'success' : 'error'}
            label={reading.passesAA ? 'AA passed' : 'AA failed'}
          />
        )}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        Text: {theme.palette.text.primary} · Surface: {theme.palette.background.paper}
      </Typography>
    </Stack>
  </Box>
);

const ThemeContrastExample = () => {
  const headingId = useId();
  const [fixed, setFixed] = useState(true);
  const [readings, setReadings] = useState<{ light: Reading | null; dark: Reading | null }>({
    light: null,
    dark: null,
  });
  const lightSurfaceRef = useRef<HTMLDivElement>(null);
  const lightTextRef = useRef<HTMLParagraphElement>(null);
  const darkSurfaceRef = useRef<HTMLDivElement>(null);
  const darkTextRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (
      !lightSurfaceRef.current ||
      !lightTextRef.current ||
      !darkSurfaceRef.current ||
      !darkTextRef.current
    ) {
      return;
    }

    setReadings({
      light: inspectPreview(lightSurfaceRef.current, lightTextRef.current),
      dark: inspectPreview(darkSurfaceRef.current, darkTextRef.current),
    });
  }, [fixed]);

  const complete = readings.light !== null && readings.dark !== null;
  const bothPass = readings.light?.passesAA && readings.dark?.passesAA;
  const summary = !complete
    ? 'Waiting for contrast measurements.'
    : bothPass
      ? 'Both themes meet the AA contrast requirement for body text.'
      : readings.light?.passesAA && !readings.dark?.passesAA
        ? 'Light mode passes, but dark mode fails. The same text color needs a different value on a dark surface.'
        : 'One or more themes fail the AA contrast requirement.';

  return (
    <Paper
      component="section"
      aria-labelledby={headingId}
      variant="outlined"
      sx={{ mt: 3, p: { xs: 2, sm: 3 } }}
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography id={headingId} component="h3" variant="h6" gutterBottom>
            Light mode and dark mode
          </Typography>
          <Typography color="text.secondary">
            A color that passes in one theme can fail in another. Reuse the light-mode text color in
            dark mode to reproduce the problem, then apply theme-aware colors to fix it.
          </Typography>
        </Box>

        <Box
          role="group"
          aria-label="Theme color strategy"
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
        >
          <Button
            variant={!fixed ? 'contained' : 'outlined'}
            aria-pressed={!fixed}
            onClick={() => setFixed(false)}
          >
            Reuse light-mode text color
          </Button>
          <Button
            variant={fixed ? 'contained' : 'outlined'}
            aria-pressed={fixed}
            onClick={() => setFixed(true)}
          >
            Use theme-aware colors
          </Button>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <ThemePreview
            mode="Light"
            theme={lightTheme}
            surfaceRef={lightSurfaceRef}
            textRef={lightTextRef}
            reading={readings.light}
          />
          <ThemePreview
            mode="Dark"
            theme={fixed ? darkFixedTheme : darkBrokenTheme}
            surfaceRef={darkSurfaceRef}
            textRef={darkTextRef}
            reading={readings.dark}
          />
        </Box>

        <Box aria-live="polite" aria-atomic="true">
          <Alert severity={!complete ? 'info' : bothPass ? 'success' : 'warning'} role="note">
            {summary}
            {readings.light && readings.dark && (
              <>
                {' '}
                Light: {readings.light.ratio.toFixed(2)}:1. Dark: {readings.dark.ratio.toFixed(2)}
                :1.
              </>
            )}
          </Alert>
        </Box>
        <Typography variant="caption" color="text.secondary">
          Normal text requires at least 4.5:1 for WCAG AA. Ratios are measured using the sample
          elements' computed colors; decisions use unrounded values. Only the sample surfaces switch
          themes, not the lab controls.
        </Typography>

        <Box>
          <Typography component="h4" variant="subtitle1" sx={{ fontWeight: 650, mb: 1 }}>
            Fix the color token, not each component
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            The component uses MUI's text.primary token in both themes. Give that token an
            appropriate value for each palette mode rather than reusing a fixed color.
          </Typography>
          <Box
            component="pre"
            sx={{
              m: 0,
              p: 2,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              fontSize: '0.85rem',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}
          >
            <code>
              {'// Light theme\ntext: { primary: '}
              <Box component="span" sx={{ color: 'warning.main', fontWeight: 700 }}>
                {`'${lightText}'`}
              </Box>
              {' }\n\n// Dark theme\ntext: { primary: '}
              <Box component="span" sx={{ color: 'warning.main', fontWeight: 700 }}>
                {`'${darkText}'`}
              </Box>
              {" }\n\n// The component stays unchanged\nsx={{ color: 'text.primary' }}"}
            </code>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
};

export default ThemeContrastExample;
