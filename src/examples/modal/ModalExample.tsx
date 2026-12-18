import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Link,
  Paper,
  Stack,
  Stepper,
  Step,
  StepLabel,
  Typography,
} from '@mui/material';

import AccessibilityInspector from '../../components/AccessibilityInspector';
import type { AccessibilityFinding } from '../../types/accessibility';
import { upsertFinding } from '../../utils/upsertFinding';
import AccessibleModal from './AccessibleModal';
import InaccessibleModal from './InaccessibleModal';
import {
  escapeFinding,
  focusFinding,
  restorationFinding,
  semanticsFinding,
  tabFinding,
} from './modalFindings';

const steps = ['Experience', 'Audit', 'Remediate', 'Verify'];
type Demo = 'broken' | 'fixed';
interface DemoSession {
  demo: Demo;
  trigger: HTMLButtonElement;
  closed: boolean;
}

const checks = [
  { id: 'dialog-semantics', label: 'Dialog semantics and text references' },
  { id: 'dialog-focus', label: 'Initial focus' },
  { id: 'dialog-tab', label: 'Tab' },
  { id: 'dialog-shift-tab', label: 'Shift + Tab' },
  { id: 'dialog-escape', label: 'Escape' },
  { id: 'dialog-restore', label: 'Focus restoration' },
];

const ModalExample = () => {
  const [openDemo, setOpenDemo] = useState<Demo | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [auditFindings, setAuditFindings] = useState<AccessibilityFinding[]>([]);
  const [verificationFindings, setVerificationFindings] = useState<AccessibilityFinding[]>([]);
  const [lastFinding, setLastFinding] = useState<AccessibilityFinding>();
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(activeStep);
  const accessibleDialogRef = useRef<HTMLDivElement>(null);
  const inaccessibleDialogRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<DemoSession | null>(null);
  const timers = useRef(new Set<number>());

  const schedule = useCallback((callback: () => void, delay = 0) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      callback();
    }, delay);
    timers.current.add(id);
  }, []);

  useEffect(() => {
    const scheduled = timers.current;
    return () => {
      scheduled.forEach((id) => window.clearTimeout(id));
      scheduled.clear();
    };
  }, []);

  const recordFinding = useCallback((demo: Demo, finding: AccessibilityFinding) => {
    const setter = demo === 'fixed' ? setVerificationFindings : setAuditFindings;
    setter((previous) => {
      // A single observed focus escape is meaningful even if a later key press re-enters.
      if (
        (finding.id === 'dialog-tab' || finding.id === 'dialog-shift-tab') &&
        finding.status === 'pass' &&
        previous.some((item) => item.id === finding.id && item.status === 'fail')
      ) {
        return previous;
      }
      return upsertFinding(previous, finding);
    });
    setLastFinding(finding);
  }, []);

  const startDemo = (demo: Demo, trigger: HTMLButtonElement) => {
    trigger.focus();
    sessionRef.current = { demo, trigger, closed: false };
    setLastFinding(undefined);
    // Keep prior observations so repeated visits can complete different checks.
    setOpenDemo(demo);
  };

  const closeDemo = () => {
    const session = sessionRef.current;
    if (!session || session.closed) return;
    session.closed = true;
    setOpenDemo(null);
    schedule(() => {
      if (sessionRef.current === session) {
        recordFinding(session.demo, restorationFinding(document.activeElement === session.trigger));
      }
    });
  };

  useEffect(() => {
    const session = sessionRef.current;
    if (!openDemo || !session || session.closed) return;

    const ref = openDemo === 'fixed' ? accessibleDialogRef : inaccessibleDialogRef;

    schedule(() => {
      if (sessionRef.current !== session || session.closed || !ref.current) return;
      recordFinding(openDemo, semanticsFinding(ref.current));
      recordFinding(openDemo, focusFinding(ref.current.contains(document.activeElement)));
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' && event.key !== 'Escape') return;
      const { key, shiftKey } = event;
      // The capture listener observes input without interfering with native or MUI behavior.
      // Check focus after the key's default action and the dialog's handlers have run.
      schedule(() => {
        if (sessionRef.current !== session) return;
        if (key === 'Escape') {
          recordFinding(openDemo, escapeFinding(session.closed));
        } else if (!session.closed && ref.current) {
          recordFinding(
            openDemo,
            tabFinding(ref.current.contains(document.activeElement), shiftKey),
          );
        }
      });
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [openDemo, recordFinding, schedule]);

  useEffect(() => {
    if (previousStep.current !== activeStep) {
      previousStep.current = activeStep;
      stepHeadingRef.current?.focus();
    }
  }, [activeStep]);

  const reset = () => {
    sessionRef.current = null;
    setAuditFindings([]);
    setVerificationFindings([]);
    setLastFinding(undefined);
    setActiveStep(0);
  };

  const comparisonStatus = (findings: AccessibilityFinding[], id: string) => {
    const finding = findings.find((item) => item.id === id);
    return finding?.status === 'pass'
      ? 'Passed'
      : finding?.status === 'fail'
        ? 'Failed'
        : 'Not tested';
  };

  const handleClearFindings = () => {
    if (activeStep === 3) {
      setVerificationFindings([]);
    } else {
      setAuditFindings([]);
    }

    setLastFinding(undefined);
  };

  return (
    <Box
      component="section"
      id="modal-case-study"
      aria-labelledby="modal-case-title"
      sx={{ scrollMarginTop: 24 }}
    >
      <Stack spacing={1}>
        <Typography id="modal-case-title" component="h2" variant="h4" sx={{ fontWeight: 650 }}>
          Modal Case Study
        </Typography>
        <Typography color="text.secondary">
          A familiar-looking dialog can leave keyboard and screen-reader users lost. Experience the
          problem, inspect the evidence, and test the fix.
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ mt: 3, p: { xs: 2, sm: 3 } }}>
        <Stepper
          activeStep={activeStep}
          alternativeLabel
          sx={{ mb: 3, '& .MuiStepLabel-label': { fontSize: { xs: '0.68rem', sm: '0.875rem' } } }}
        >
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel aria-current={index === activeStep ? 'step' : undefined}>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <Typography ref={stepHeadingRef} component="h3" tabIndex={-1} variant="h6" gutterBottom>
          {steps[activeStep]}
        </Typography>

        {activeStep === 0 && (
          <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Alert severity="warning">
              This demonstration is intentionally inaccessible. You can dismiss it with its Cancel
              or Close button.
            </Alert>
            <Typography>
              Open the dialog using the keyboard. Notice where focus is. Try Tab and Shift + Tab
              several times, then press Escape. Close the dialog to see your full audit evidence.
            </Typography>
            <Button
              variant="contained"
              onClick={(event) => startDemo('broken', event.currentTarget)}
            >
              Open inaccessible dialog
            </Button>
          </Stack>
        )}

        {activeStep === 1 && (
          <Stack spacing={2}>
            <Typography>
              Review what happened during your interaction. Untested behavior is not automatically
              considered a failure or a pass.
            </Typography>
            {auditFindings.length === 0 && (
              <Alert severity="info">
                No observations yet. Go back to Experience and try the demonstration.
              </Alert>
            )}
            <Typography variant="body2" color="text.secondary">
              Poor dialog semantics can hide context from screen readers, and missing focus
              management can allow keyboard users to interact with the underlying page.
            </Typography>
          </Stack>
        )}

        {activeStep === 2 && (
          <Stack spacing={2}>
            <Typography>
              Replace the custom overlay with MUI Dialog, supply a programmatic name and
              description, and retain its default focus and keyboard management.
            </Typography>
            <Box
              component="ul"
              sx={{
                pl: 3,
                m: 0,
                '& li': {
                  mb: 1,
                },
                '& code': {
                  color: 'warning.main',
                  fontWeight: 600,
                },
              }}
            >
              <li>
                Give the dialog a descriptive title and connect it with <code>aria-labelledby</code>
                .
              </li>
              <li>
                Associate the explanatory text with <code>aria-describedby</code>.
              </li>
              <li>Move focus into the dialog; contain focus while it is modal.</li>
              <li>Support Escape dismissal and return focus to the opening control.</li>
            </Box>
            <Typography variant="body2" color="text.secondary">
              MUI can provide much of this behavior, but component configuration and real user
              interactions still need verification. See the{' '}
              <Link href="https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/">
                W3C modal dialog guidance
              </Link>
              .
            </Typography>
          </Stack>
        )}

        {activeStep === 3 && (
          <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Typography>
              Repeat the same keyboard sequence with the remediated dialog. Try Escape, then reopen
              and use Close. The table shows observations from your trials, not certification.
            </Typography>
            <Button
              variant="contained"
              onClick={(event) => startDemo('fixed', event.currentTarget)}
            >
              Open accessible dialog
            </Button>
            <Box sx={{ width: '100%', overflowX: 'auto' }}>
              <Box
                component="table"
                sx={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  textAlign: 'left',
                  '& th, & td': { py: 1.25, px: 1, borderBottom: 1, borderColor: 'divider' },
                }}
              >
                <caption style={{ textAlign: 'left', paddingBottom: 8 }}>
                  Observed results: before and after remediation
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Check</th>
                    <th scope="col">Before</th>
                    <th scope="col">After</th>
                  </tr>
                </thead>
                <tbody>
                  {checks.map(({ id, label }) => (
                    <tr key={id}>
                      <th scope="row">{label}</th>
                      {[auditFindings, verificationFindings].map((findings, index) => {
                        const status = comparisonStatus(findings, id);
                        return (
                          <td key={index}>
                            <Chip
                              size="small"
                              variant="outlined"
                              color={
                                status === 'Passed'
                                  ? 'success'
                                  : status === 'Failed'
                                    ? 'error'
                                    : 'default'
                              }
                              label={status}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </Box>
            </Box>
          </Stack>
        )}

        <Stack direction="row" sx={{ mt: 4, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Button
            onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
            disabled={activeStep === 0 || Boolean(openDemo)}
          >
            Back
          </Button>
          <Button onClick={reset} disabled={Boolean(openDemo)}>
            Reset case study
          </Button>
          <Button
            variant="outlined"
            onClick={() => setActiveStep((step) => Math.min(steps.length - 1, step + 1))}
            disabled={activeStep === steps.length - 1 || Boolean(openDemo)}
          >
            Next
          </Button>
        </Stack>
      </Paper>

      {!openDemo && (
        <AccessibilityInspector
          findings={activeStep === 3 ? verificationFindings : auditFindings}
          onClear={handleClearFindings}
        />
      )}
      <AccessibleModal
        open={openDemo === 'fixed'}
        onClose={closeDemo}
        dialogRef={accessibleDialogRef}
        finding={lastFinding}
      />
      <InaccessibleModal
        open={openDemo === 'broken'}
        onClose={closeDemo}
        dialogRef={inaccessibleDialogRef}
        finding={lastFinding}
      />
    </Box>
  );
};

export default ModalExample;
