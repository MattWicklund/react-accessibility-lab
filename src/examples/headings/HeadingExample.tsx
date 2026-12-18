import { useLayoutEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Link, Paper, Stack, Typography } from '@mui/material';

type Heading = { level: number; text: string };

const expectedLevels = [3, 4, 4];

const HeadingExample = () => {
  const [isFixed, setIsFixed] = useState(true);
  const [isRevealed, setIsRevealed] = useState(false);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const sampleRef = useRef<HTMLDivElement>(null);

  // Read the committed sample DOM, not the mode's anticipated heading levels.
  useLayoutEffect(() => {
    if (!isRevealed || !sampleRef.current) return;
    const elements = sampleRef.current.querySelectorAll('h1,h2,h3,h4,h5,h6');
    setHeadings(
      Array.from(elements, (element) => ({
        level: Number(element.tagName.slice(1)),
        text: element.textContent?.trim() ?? '',
      })),
    );
  }, [isFixed, isRevealed]);

  const hasExpectedOutline =
    headings.length === expectedLevels.length &&
    headings.every(({ level }, index) => level === expectedLevels[index]);
  const mismatches = headings.filter(({ level }, index) => level !== expectedLevels[index]).length;

  return (
    <Box
      component="section"
      id="heading-case-study"
      aria-labelledby="heading-case-title"
      sx={{ scrollMarginTop: 24 }}
    >
      <Stack spacing={1}>
        <Typography id="heading-case-title" component="h2" variant="h4" sx={{ fontWeight: 650 }}>
          Heading hierarchy
        </Typography>
        <Typography color="text.secondary">
          A website can look perfect while its underlying structure is difficult to navigate. Think
          of headings as the table of contents of a page: screen-reader users can jump between them
          to find information.
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ mt: 3, p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3}>
          <Box>
            <Typography component="h3" variant="h6" gutterBottom>
              Same design. Different experience.
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Switch between the two versions. The report looks the same. Reveal its document
              structure to see what changes beneath the surface.
            </Typography>
          </Box>
          <Box
            aria-label="Select example"
            role="group"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
          >
            <Button
              variant={!isFixed ? 'contained' : 'outlined'}
              aria-pressed={!isFixed}
              onClick={() => setIsFixed(false)}
            >
              Broken structure
            </Button>
            <Button
              variant={isFixed ? 'contained' : 'outlined'}
              aria-pressed={isFixed}
              onClick={() => setIsFixed(true)}
            >
              Remediated structure
            </Button>
          </Box>
          <Box aria-live="polite">
            <Typography variant="body2" color="text.secondary">
              {isFixed
                ? 'Remediated example selected.'
                : 'Deliberately broken example selected. Switch back to restore the report.'}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
              gap: 2,
              alignItems: 'stretch',
            }}
          >
            <Box
              sx={{
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.default',
                borderRadius: 2,
                p: { xs: 2, sm: 3 },
                minWidth: 0,
              }}
            >
              <Typography variant="overline" color="text.secondary" component="p" sx={{ mb: 2 }}>
                Visible report
              </Typography>
              <Box ref={sampleRef} role="region" aria-label="Example analytics report">
                <Typography
                  component={isFixed ? 'h3' : 'h5'}
                  variant="h5"
                  sx={{ fontWeight: 600 }}
                  gutterBottom
                >
                  Network performance report
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  A sample dashboard summarizing connection quality.
                </Typography>
                <Typography
                  component={isFixed ? 'h4' : 'h2'}
                  variant="subtitle1"
                  sx={{ fontWeight: 600 }}
                >
                  Download speed
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Monitor changes over time.
                </Typography>
                <Typography
                  component={isFixed ? 'h4' : 'h6'}
                  variant="subtitle1"
                  sx={{ fontWeight: 600 }}
                >
                  Latency
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Review responsiveness across networks.
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                p: { xs: 2, sm: 3 },
                minWidth: 0,
              }}
            >
              <Typography variant="overline" color="text.secondary" component="p" sx={{ mb: 2 }}>
                Under the hood
              </Typography>
              <Stack spacing={2} sx={{ alignItems: 'flex-start', mb: 2 }}>
                {!isRevealed && (
                  <Typography color="text.secondary">
                    The visual design doesn't reveal the actual document hierarchy.
                  </Typography>
                )}
                <Button
                  variant={isRevealed ? 'outlined' : 'contained'}
                  aria-expanded={isRevealed}
                  aria-controls="heading-inspection"
                  onClick={() => setIsRevealed((previous) => !previous)}
                >
                  {isRevealed ? 'Hide document structure' : 'Reveal document structure'}
                </Button>
              </Stack>
              <Box id="heading-inspection" hidden={!isRevealed}>
                <Stack spacing={2}>
                  <Typography
                    aria-live="polite"
                    aria-atomic="true"
                    color={hasExpectedOutline ? 'success.main' : 'error.main'}
                    variant="body2"
                    sx={{ fontWeight: 600 }}
                  >
                    {hasExpectedOutline
                      ? 'All 3 headings match the intended hierarchy.'
                      : `${mismatches} of 3 headings have incorrect levels.`}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Observed outline, derived from the actual heading elements and their levels.
                  </Typography>
                  <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
                    <Stack component="li" direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Chip size="small" label="h2" variant="outlined" />
                      <Typography variant="body2">
                        Heading hierarchy (containing section)
                      </Typography>
                    </Stack>
                    {headings.map(({ level, text }, index) => {
                      const expected = expectedLevels[index];
                      const matches = level === expected;
                      return (
                        <Stack
                          component="li"
                          key={index}
                          spacing={0.5}
                          sx={{ pl: Math.min(Math.max(level - 2, 0), 4) * 1.5 }}
                        >
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Chip
                              size="small"
                              label={`h${level}`}
                              color={matches ? 'success' : 'error'}
                              variant="outlined"
                            />
                            <Typography variant="body2">{text}</Typography>
                          </Stack>
                          {!matches && (
                            <Typography variant="caption" color="error.main">
                              Expected h{expected}
                              {level > expected ? ' — level skipped' : ' — incorrect section level'}
                            </Typography>
                          )}
                        </Stack>
                      );
                    })}
                  </Stack>
                </Stack>
              </Box>
            </Box>
          </Box>
          {isRevealed && (
            <>
              <Alert severity={hasExpectedOutline ? 'success' : 'error'} role="note">
                <strong>
                  {hasExpectedOutline ? 'Logical structure: ' : 'Misleading structure: '}
                </strong>
                {hasExpectedOutline
                  ? 'Download speed and Latency belong to the same report. The appearance is unchanged.'
                  : 'The report skips heading levels, Download speed appears as a peer of the containing section, and Latency has an unrelated depth. The report looks normal, but its organization is misleading.'}
              </Alert>
              <Box>
                <Typography component="h3" variant="h6" gutterBottom>
                  The engineering fix
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  In MUI Typography, <code>variant</code> controls appearance while{' '}
                  <code>component</code> controls the HTML element. Here's the targeted change for
                  the report title.
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2,
                  }}
                >
                  {[
                    { label: 'Before — broken', tag: 'h5', color: 'error.main' },
                    { label: 'After — remediated', tag: 'h3', color: 'success.main' },
                  ].map(({ label, tag, color }) => (
                    <Box
                      key={tag}
                      sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2, minWidth: 0 }}
                    >
                      <Typography color={color} sx={{ fontWeight: 600 }} variant="body2">
                        {label}
                      </Typography>
                      <Box
                        component="pre"
                        sx={{
                          m: 0,
                          mt: 1,
                          fontSize: '0.85rem',
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        <code>
                          {'<Typography\n  variant="h5"\n  '}
                          <Box
                            component="span"
                            sx={{ color, fontWeight: 700 }}
                          >{`component="${tag}"`}</Box>
                          {'\n>\n  Network performance report\n</Typography>'}
                        </code>
                      </Box>
                    </Box>
                  ))}
                </Box>
                <Typography variant="body2" sx={{ mt: 2 }}>
                  The two subsections receive h4 elements in the fixed version, with their original
                  visual styles preserved.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Heading navigation through assistive technology is different from ordinary Tab
                  navigation between interactive controls. This outline illustrates the HTML levels,
                  not a simulation of a particular screen reader.
                </Typography>
              </Box>
            </>
          )}
          <Typography variant="caption" color="text.secondary">
            This is a targeted DOM inspection, not a complete WCAG conformance test. See the{' '}
            <Link href="https://www.w3.org/WAI/tutorials/page-structure/headings/">
              W3C headings guidance
            </Link>
            .
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
};

export default HeadingExample;
