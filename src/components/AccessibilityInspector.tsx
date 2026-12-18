import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, Divider, Link, Paper, Stack, Typography } from '@mui/material';

import type { AccessibilityFinding } from '../types/accessibility';

interface AccessibilityInspectorProps {
  findings: AccessibilityFinding[];
  onClear?: () => void;
  totalChecks?: number;
  phase?: 'audit' | 'verification';
}

const statusDetails = {
  pass: {
    label: 'Passed',
    color: 'success.main',
    Icon: CheckCircleOutlineIcon,
  },
  fail: {
    label: 'Failed',
    color: 'error.main',
    Icon: ErrorOutlineIcon,
  },
  info: {
    label: 'Info',
    color: 'info.main',
    Icon: InfoOutlinedIcon,
  },
} satisfies Record<
  AccessibilityFinding['status'],
  {
    label: string;
    color: string;
    Icon: typeof CheckCircleOutlineIcon;
  }
>;

const AccessibilityInspector = ({
  findings,
  onClear,
  totalChecks,
  phase,
}: AccessibilityInspectorProps) => {
  const passed = findings.filter((finding) => finding.status === 'pass').length;
  const failed = findings.filter((finding) => finding.status === 'fail').length;
  const isClearDisabled = findings.length === 0;

  return (
    <Paper variant="outlined" sx={{ mt: 4, p: 3 }}>
      <Stack spacing={2}>
        <Stack
          spacing={0.5}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
          }}
        >
          <Typography component="h3" variant="h6">
            Live Accessibility Inspector
          </Typography>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            {onClear && (
              <Button
                aria-disabled={isClearDisabled}
                disableRipple={isClearDisabled}
                color="inherit"
                onClick={isClearDisabled ? undefined : onClear}
                size="small"
                sx={{
                  textTransform: 'none',
                  px: 2,
                  '&[aria-disabled="true"]': {
                    color: 'action.disabled',
                    cursor: 'default',
                  },
                }}
              >
                Clear Findings
              </Button>
            )}
            <Typography
              color="text.secondary"
              variant="body2"
              aria-live="polite"
              aria-atomic="true"
            >
              {findings.length} {findings.length === 1 ? 'finding' : 'findings'}
            </Typography>
          </Stack>
        </Stack>

        {totalChecks !== undefined && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {phase === 'verification' ? 'Verification summary' : 'Audit summary'}
            </Typography>
            <Typography variant="body2" color="error.main">
              {failed} failed
            </Typography>
            <Typography variant="body2" color="success.main">
              {passed} passed
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {Math.max(0, totalChecks - passed - failed)} not tested
            </Typography>
          </Box>
        )}
        {findings.length === 0 ? (
          <Typography color="text.secondary">
            Waiting for interaction. Open the demonstration dialog to begin.
          </Typography>
        ) : (
          <Stack
            component="ul"
            divider={<Divider component="li" role="presentation" flexItem />}
            role="list"
            spacing={2}
            sx={{ listStyle: 'none', m: 0, p: 0 }}
          >
            {findings.map((finding) => {
              const { Icon, color, label } = statusDetails[finding.status];

              return (
                <Stack
                  key={finding.id}
                  component="li"
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: 'flex-start', pt: 1 }}
                >
                  <Icon aria-hidden="true" sx={{ color, mt: 0.25 }} />
                  <Stack spacing={0.5}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={0.5}
                      sx={{ alignItems: { xs: 'flex-start', sm: 'baseline' } }}
                    >
                      <Typography component="p" variant="subtitle1">
                        {finding.title}
                      </Typography>
                      <Typography sx={{ color }} variant="body2">
                        {label}
                      </Typography>
                    </Stack>
                    {finding.impact && (
                      <Typography variant="body2" color="text.secondary">
                        <strong>User impact:</strong> {finding.impact}
                      </Typography>
                    )}

                    <Box component="details" sx={{ mt: 1 }}>
                      <Box
                        component="summary"
                        sx={{
                          cursor: 'pointer',
                          color: 'primary.main',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                        }}
                      >
                        Evidence and remediation
                      </Box>
                      <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                        {finding.selector && (
                          <Typography color="text.secondary" variant="body2">
                            Element: {finding.selector}
                          </Typography>
                        )}
                        <Typography variant="body2">
                          <strong>Observed behavior:</strong> {finding.description}
                        </Typography>
                        {finding.expectedBehavior && (
                          <Typography variant="body2">
                            <strong>Expected behavior:</strong> {finding.expectedBehavior}
                          </Typography>
                        )}

                        {finding.status === 'fail' && finding.recommendation && (
                          <Typography variant="body2">
                            <strong>Recommended remediation:</strong> {finding.recommendation}
                          </Typography>
                        )}

                        {finding.verificationProcedure && (
                          <Typography variant="body2">
                            <strong>Verification procedure:</strong> {finding.verificationProcedure}
                          </Typography>
                        )}

                        {finding.references?.map((reference) => (
                          <Link key={reference.href} href={reference.href} variant="body2">
                            {reference.label}
                          </Link>
                        ))}
                      </Stack>
                    </Box>
                    {finding.wcagCriteria && (
                      <Typography color="text.secondary" variant="body2">
                        WCAG criteria: {finding.wcagCriteria.join(', ')}
                      </Typography>
                    )}
                  </Stack>
                </Stack>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default AccessibilityInspector;
