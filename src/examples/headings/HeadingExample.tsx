import { useRef, useState } from 'react';
import { Alert, Box, Button, Link, Paper, Stack, Typography } from '@mui/material';

type Heading = { level: number; text: string };

const HeadingExample = () => {
  const [isFixed, setIsFixed] = useState(true);
  const [headings, setHeadings] = useState<Heading[] | null>(null);
  const sampleRef = useRef<HTMLDivElement>(null);

  const setMode = (fixed: boolean) => {
    setIsFixed(fixed);
    setHeadings(null);
  };

  const inspect = () => {
    if (!sampleRef.current) return;
    const elements = sampleRef.current.querySelectorAll('h1,h2,h3,h4,h5,h6');
    setHeadings(
      Array.from(elements, (element) => ({
        level: Number(element.tagName.slice(1)),
        text: element.textContent?.trim() ?? '',
      })),
    );
  };

  const hasExpectedOutline = headings?.map(({ level }) => level).join(',') === '3,4,4';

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
          Visual styling and document structure are different. A screen-reader user can navigate by
          headings, so their levels should communicate the page's actual organization.
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ mt: 3, p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Box
            aria-label="Select example"
            role="group"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
          >
            <Button
              variant={!isFixed ? 'contained' : 'outlined'}
              aria-pressed={!isFixed}
              onClick={() => setMode(false)}
            >
              Broken structure
            </Button>
            <Button
              variant={isFixed ? 'contained' : 'outlined'}
              aria-pressed={isFixed}
              onClick={() => setMode(true)}
            >
              Remediated structure
            </Button>
          </Box>
          {!isFixed && (
            <Alert severity="warning">
              This sample deliberately uses misleading heading levels. Select Remediated structure
              to restore it.
            </Alert>
          )}
          <Typography variant="body2" color="text.secondary">
            The two versions look identical. Inspect the sample to discover how the document
            structure differs.
          </Typography>
          <Box
            ref={sampleRef}
            role="region"
            aria-label="Example analytics report"
            sx={{
              border: 1,
              borderColor: 'divider',
              bgcolor: 'background.default',
              borderRadius: 2,
              p: { xs: 2, sm: 3 },
            }}
          >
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
          <Box>
            <Button variant="contained" onClick={inspect}>
              Inspect heading structure
            </Button>
          </Box>
          <Box aria-live="polite">
            {headings && (
              <Stack spacing={2}>
                <Alert severity={hasExpectedOutline ? 'success' : 'error'}>
                  {hasExpectedOutline
                    ? 'The observed outline matches the sample hierarchy.'
                    : 'The observed heading levels do not match the sample hierarchy.'}
                </Alert>
                <Box component="ol" sx={{ m: 0, pl: 3 }}>
                  {headings.map(({ level, text }, index) => (
                    <Box component="li" key={index} sx={{ py: 0.5 }}>
                      <Typography variant="body2">
                        <Box component="code" sx={{ color: 'primary.main', mr: 1 }}>
                          {'h' + level}
                        </Box>
                        {text}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <Typography variant="body2">
                  The report is a subsection of this case study (h2), so it starts at h3 with two h4
                  subsections. In MUI Typography, use <code>component</code> for semantic markup and{' '}
                  <code>variant</code> for styling.
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  This is a targeted DOM inspection, not a complete WCAG conformance test. See the{' '}
                  <Link href="https://www.w3.org/WAI/tutorials/page-structure/headings/">
                    W3C headings guidance
                  </Link>
                  .
                </Typography>
              </Stack>
            )}
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
};

export default HeadingExample;
