import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Link, Paper, Stack, Typography } from '@mui/material';

import { evaluateTextContrast } from '../../utils/colorContrast';
import ThemeContrastExample from './ThemeContrastExample';

type Palette = { foreground: string; background: string };
type ColorKey = keyof Palette;
type Reading = NonNullable<ReturnType<typeof evaluateTextContrast>> & { fontSize: number };
type Readings = { title: Reading | null; body: Reading | null };

const presets = [
  { label: 'Low contrast', foreground: '#aaaaaa', background: '#ffffff' },
  { label: 'Large text only', foreground: '#888888', background: '#ffffff' },
  { label: 'Remediated', foreground: '#333333', background: '#ffffff' },
];
const initialPalette = { foreground: '#333333', background: '#ffffff' };
const hexPattern = /^#[0-9a-f]{6}$/i;

interface ColorControlProps {
  label: string;
  draft: string;
  value: string;
  onChange: (value: string) => void;
}

const ColorControl = ({ label, draft, value, onChange }: ColorControlProps) => {
  const invalid = !hexPattern.test(draft);
  const id = useId();
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-end', minWidth: 0 }}>
      <Box
        component="input"
        type="color"
        aria-label={`Pick ${label.toLowerCase()}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        sx={{
          width: 48,
          height: 44,
          alignSelf: 'flex-start',
          mt: 3,
          p: 0.5,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          bgcolor: 'background.default',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      />
      <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="label" htmlFor={id} variant="body2">
          {label} (hex)
        </Typography>
        <Box
          component="input"
          type="text"
          id={id}
          value={draft}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          sx={{
            width: '100%',
            minHeight: 44,
            boxSizing: 'border-box',
            bgcolor: 'background.default',
            color: 'text.primary',
            border: 1,
            borderColor: invalid ? 'error.main' : 'text.secondary',
            borderRadius: 1,
            font: 'inherit',
            px: 1.5,
          }}
        />
        {invalid && (
          <Typography id={`${id}-error`} color="error.main" variant="caption">
            Use # followed by six hex digits. Last valid color retained.
          </Typography>
        )}
      </Stack>
    </Stack>
  );
};

const readTextContrast = (element: HTMLElement, background: string): Reading | null => {
  const style = window.getComputedStyle(element);
  const fontSize = style.fontSize.endsWith('px') ? parseFloat(style.fontSize) : NaN;
  const fontWeight =
    style.fontWeight === 'bold'
      ? 700
      : style.fontWeight === 'normal'
        ? 400
        : Number(style.fontWeight);
  const result = evaluateTextContrast(style.color, background, fontSize, fontWeight);
  return result ? { ...result, fontSize } : null;
};

const ContrastExample = () => {
  const [palette, setPalette] = useState<Palette>(initialPalette);
  const [drafts, setDrafts] = useState<Palette>(initialPalette);
  const [readings, setReadings] = useState<Readings>({ title: null, body: null });
  const surfaceRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);

  // The diagnostics inspect the styles actually committed to this controlled sample.
  // The sample uses only opaque, solid sRGB colors, with no compositing or gradients.
  useLayoutEffect(() => {
    if (!surfaceRef.current || !titleRef.current || !bodyRef.current) return;
    const background = window.getComputedStyle(surfaceRef.current).backgroundColor;
    setReadings({
      title: readTextContrast(titleRef.current, background),
      body: readTextContrast(bodyRef.current, background),
    });
  }, [palette]);

  const changeColor = (key: ColorKey, value: string) => {
    setDrafts((previous) => ({ ...previous, [key]: value }));
    if (hexPattern.test(value)) {
      setPalette((previous) => ({ ...previous, [key]: value.toLowerCase() }));
    }
  };

  const selectPreset = ({ foreground, background }: Palette) => {
    const next = { foreground, background };
    setPalette(next);
    setDrafts(next);
  };

  const sampleReadings = [
    { label: 'Report heading', reading: readings.title },
    { label: 'Body text', reading: readings.body },
  ];
  const complete = readings.title !== null && readings.body !== null;
  const aaPass = complete && readings.title?.passesAA && readings.body?.passesAA;
  const aaaPass = complete && readings.title?.passesAAA && readings.body?.passesAAA;

  const summary = !complete
    ? 'Waiting for measurable text and background styles.'
    : aaPass
      ? aaaPass
        ? 'Both text samples meet AA and AAA contrast thresholds.'
        : 'Both text samples meet AA contrast thresholds, but not both meet AAA.'
      : readings.title?.passesAA && !readings.body?.passesAA
        ? 'The heading passes AA, but the body text fails. Larger text has a lower contrast threshold.'
        : 'One or more text samples fail AA contrast. Increase the difference between text and background.';

  return (
    <Box
      component="section"
      id="contrast-case-study"
      aria-labelledby="contrast-case-title"
      sx={{ scrollMarginTop: 24 }}
    >
      <Stack spacing={1}>
        <Typography id="contrast-case-title" component="h2" variant="h4" sx={{ fontWeight: 650 }}>
          Color contrast
        </Typography>
        <Typography color="text.secondary">
          Low-contrast text can be difficult to read, even when the design looks polished. Compare
          the same report in different colors and see how the results change.
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ mt: 3, p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3}>
          <Box
            role="group"
            aria-label="Contrast presets"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
          >
            {presets.map(({ label, foreground, background }) => {
              const selected =
                palette.foreground === foreground && palette.background === background;
              return (
                <Button
                  key={label}
                  variant={selected ? 'contained' : 'outlined'}
                  aria-pressed={selected}
                  onClick={() => selectPreset({ foreground, background })}
                >
                  {label}
                </Button>
              );
            })}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
              gap: 3,
            }}
          >
            <Stack spacing={2} sx={{ minWidth: 0 }}>
              <Typography component="h3" variant="h6">
                Report preview
              </Typography>
              <Typography variant="body2" color="text.secondary">
                The preview may intentionally contain low-contrast text. The controls and results
                stay outside it.
              </Typography>
              <Box
                ref={surfaceRef}
                role="region"
                aria-label="Sample network report"
                sx={{
                  backgroundColor: palette.background,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 3,
                  minHeight: 180,
                  overflowWrap: 'anywhere',
                }}
              >
                <Typography
                  ref={titleRef}
                  component="h4"
                  sx={{ color: palette.foreground, fontSize: '24px', fontWeight: 700, mb: 1.5 }}
                >
                  Network performance
                </Typography>
                <Typography
                  ref={bodyRef}
                  component="p"
                  sx={{
                    color: palette.foreground,
                    fontSize: '16px',
                    fontWeight: 400,
                    lineHeight: 1.6,
                  }}
                >
                  Your report is ready. Review connection quality over the last 30 days to identify
                  changes in network performance.
                </Typography>
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 1 }}>
                <ColorControl
                  label="Text color"
                  value={palette.foreground}
                  draft={drafts.foreground}
                  onChange={(value) => changeColor('foreground', value)}
                />
                <ColorControl
                  label="Background color"
                  value={palette.background}
                  draft={drafts.background}
                  onChange={(value) => changeColor('background', value)}
                />
              </Box>
            </Stack>

            <Stack spacing={2} sx={{ minWidth: 0 }}>
              <Typography component="h3" variant="h6">
                Live contrast inspector
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Measured from the preview's computed foreground and background styles.
              </Typography>
              <Stack spacing={1.5}>
                {sampleReadings.map(({ label, reading }) => (
                  <Box
                    key={label}
                    role="group"
                    aria-label={`${label} contrast results`}
                    sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        alignItems: 'baseline',
                      }}
                    >
                      <Typography component="h4" variant="subtitle1" sx={{ fontWeight: 650 }}>
                        {label}
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
                      >
                        {reading ? `${reading.ratio.toFixed(2)}:1` : 'Not measured'}
                      </Typography>
                    </Stack>
                    {reading && (
                      <>
                        <Typography variant="body2" color="text.secondary">
                          {reading.fontSize}px · {reading.large ? 'Large text' : 'Normal text'}
                        </Typography>
                        <Stack spacing={1} sx={{ mt: 1.5 }}>
                          {[
                            { level: 'AA', threshold: reading.aa, pass: reading.passesAA },
                            { level: 'AAA', threshold: reading.aaa, pass: reading.passesAAA },
                          ].map(({ level, threshold, pass }) => (
                            <Stack
                              key={level}
                              direction="row"
                              spacing={1}
                              sx={{
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                              }}
                            >
                              <Typography variant="body2">
                                {level} minimum {threshold}:1
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                color={pass ? 'success' : 'error'}
                                label={pass ? 'Passed' : 'Failed'}
                              />
                            </Stack>
                          ))}
                        </Stack>
                      </>
                    )}
                  </Box>
                ))}
              </Stack>
              <Box role="status" aria-atomic="true">
                <Box
                  component="span"
                  sx={{
                    position: 'absolute',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                    clipPath: 'inset(50%)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sampleReadings.map(({ label, reading }) =>
                    reading ? `${label}: ${reading.ratio.toFixed(2)} to 1. ` : '',
                  )}
                </Box>
                <Alert severity={!complete ? 'info' : aaPass ? 'success' : 'warning'} role="note">
                  {summary}
                </Alert>
              </Box>
              <Typography variant="caption" color="text.secondary">
                Ratios are displayed to two decimal places. Pass/fail uses the unrounded value.
              </Typography>
            </Stack>
          </Box>

          <Box>
            <Typography component="h3" variant="h6" gutterBottom>
              The engineering fix
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
              Low-contrast body text can be especially difficult for people with low vision to read.
              Correct the shared text and surface color tokens rather than making isolated changes
              to each component. Keep the typography and layout unchanged.
            </Typography>
            <Box
              sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}
            >
              {[
                { label: 'Before — low contrast', text: '#aaaaaa', color: 'error.main' },
                { label: 'After — remediated', text: '#333333', color: 'success.main' },
              ].map(({ label, text, color }) => (
                <Box
                  key={label}
                  sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, minWidth: 0 }}
                >
                  <Typography color={color} variant="body2" sx={{ fontWeight: 600 }}>
                    {label}
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      mt: 1,
                      mb: 0,
                      fontSize: '0.85rem',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <code>
                      {'palette: {\n  text: { primary: '}
                      <Box component="span" sx={{ color, fontWeight: 700 }}>{`'${text}'`}</Box>
                      {" },\n  background: { paper: '#ffffff' },\n}"}
                    </code>
                  </Box>
                </Box>
              ))}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              These example MUI tokens are for a light report surface. Check all of the actual
              text/background combinations and interaction states before changing a shared theme.
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            This targeted check covers opaque, solid text and background colors only. It does not
            test gradients, transparency, images, non-text controls or full WCAG compliance. See{' '}
            <Link href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum">
              WCAG 1.4.3 (AA)
            </Link>
            {' and '}
            <Link href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced">
              WCAG 1.4.6 (AAA)
            </Link>
            .
          </Typography>
        </Stack>
      </Paper>
      <ThemeContrastExample />
    </Box>
  );
};

export default ContrastExample;
