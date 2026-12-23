import { Box, Button, Container, Divider, Link, Paper, Stack, Typography } from '@mui/material';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';

import ModalExample from './examples/modal/ModalExample';
import HeadingExample from './examples/headings/HeadingExample';
import ContrastExample from './examples/contrast/ContrastExample';
import ScannerExample from './examples/scanner/ScannerExample';

function App() {
  return (
    <>
      <Box component="header" sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg" sx={{ py: 2.5 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
          >
            <Link
              href="#main"
              sx={{
                position: 'absolute',
                top: 8,
                left: 8,
                bgcolor: 'background.paper',
                p: 2,
                zIndex: 2,
                transform: 'translateY(-160%)',
                '&:focus': { transform: 'translateY(0)' },
              }}
            >
              Skip to demonstrations
            </Link>
            <Link
              href="https://matthewwicklund.com"
              color="text.primary"
              underline="none"
              sx={{ fontWeight: 650 }}
            >
              Matthew Wicklund
            </Link>
            <Stack
              component="nav"
              aria-label="Case studies"
              direction="row"
              spacing={2}
              sx={{ flexWrap: 'wrap' }}
            >
              <Link href="#modal-case-study" color="text.secondary">
                Dialogs
              </Link>
              <Link href="#heading-case-study" color="text.secondary">
                Headings
              </Link>
              <Link href="#contrast-case-study" color="text.secondary">
                Contrast
              </Link>
              {import.meta.env.DEV && (
                <Link href="#scanner-case-study" color="text.secondary">
                  Scanner
                </Link>
              )}
              <Link href="#consulting" color="primary">
                Consulting
              </Link>
            </Stack>
          </Stack>
        </Container>
      </Box>
      <Container
        component="main"
        id="main"
        tabIndex={-1}
        maxWidth="lg"
        sx={{ py: { xs: 4, md: 7 } }}
      >
        <Box sx={{ maxWidth: 760, mb: { xs: 5, md: 7 } }}>
          <Typography
            component="h1"
            variant="h2"
            sx={{
              fontSize: { xs: '2.5rem', md: '3.75rem' },
              fontWeight: 700,
              letterSpacing: '-0.04em',
              lineHeight: 1.1,
            }}
          >
            React Accessibility Lab
          </Typography>
          <Typography
            variant="h6"
            component="p"
            color="text.secondary"
            sx={{ mt: 2, fontWeight: 400, lineHeight: 1.55 }}
          >
            Experience common accessibility barriers, see the evidence, and compare the results of
            practical engineering fixes.
          </Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
            Interactive case studies in React and Material UI. Deliberately broken examples are
            labeled.
          </Typography>
        </Box>

        <Stack spacing={{ xs: 5, md: 7 }} divider={<Divider flexItem />}>
          <ModalExample />
          <HeadingExample />
          <ContrastExample />
          {import.meta.env.DEV && <ScannerExample />}
          <Paper
            component="section"
            id="consulting"
            aria-labelledby="consulting-title"
            variant="outlined"
            sx={{ p: { xs: 3, sm: 4 }, scrollMarginTop: 24 }}
          >
            <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
              <Typography
                id="consulting-title"
                component="h2"
                variant="h4"
                sx={{ fontWeight: 650 }}
              >
                Need accessibility improvements in your application?
              </Typography>
              <Typography color="text.secondary">
                I help engineering teams identify accessibility barriers, fix them in the codebase,
                and verify the improvements with automated and manual testing.
              </Typography>
              <Box component="ul" sx={{ my: 0, pl: 3 }}>
                <li>React and TypeScript accessibility remediation</li>
                <li>WCAG-informed audits and engineering recommendations</li>
                <li>Regression tests, keyboard navigation and screen-reader testing</li>
              </Box>
              <Button
                variant="contained"
                href="https://matthewwicklund.com/#accessibility"
                endIcon={<ArrowOutwardIcon />}
              >
                View portfolio and get in touch
              </Button>
            </Stack>
          </Paper>
        </Stack>
        <Box component="footer" sx={{ mt: 6, color: 'text.secondary' }}>
          <Typography variant="body2">
            These demonstrations illustrate individual accessibility checks; they do not establish
            full WCAG compliance.
          </Typography>
        </Box>
      </Container>
    </>
  );
}

export default App;
