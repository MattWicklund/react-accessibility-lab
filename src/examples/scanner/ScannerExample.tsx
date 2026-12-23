import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

type Target = { id: string; label: string };
type Finding = {
  id: string;
  impact: string;
  help: string;
  description: string;
  helpUrl: string;
  tags: string[];
  nodeCount: number;
  nodes: { target: unknown[]; html: string; failureSummary: string }[];
};
type Report = {
  pageUrl: string;
  engine: string;
  passes: number;
  violations: Finding[];
  incomplete: Finding[];
  durationMs: number;
};

const lessonLinks: Partial<Record<string, { href: string; label: string }>> = {
  'color-contrast': { href: '#contrast-case-study', label: 'Color contrast case study' },
  'heading-order': { href: '#heading-case-study', label: 'Heading hierarchy case study' },
  'aria-dialog-name': { href: '#modal-case-study', label: 'Dialog accessibility case study' },
};

const FindingList = ({ title, findings }: { title: string; findings: Finding[] }) => (
  <Stack spacing={2} component="section" aria-label={title}>
    <Typography component="h3" variant="h6">
      {title} ({findings.length})
    </Typography>
    {findings.length === 0 && (
      <Typography color="text.secondary">None reported for this scan.</Typography>
    )}
    {findings.map((finding) => {
      const lesson = lessonLinks[finding.id];
      return (
        <Paper key={finding.id} variant="outlined" sx={{ p: 2, minWidth: 0 }}>
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <Typography component="h4" variant="subtitle1" sx={{ fontWeight: 650 }}>
                {finding.help}
              </Typography>
              {finding.impact && <Chip size="small" variant="outlined" label={finding.impact} />}
            </Stack>
            <Typography variant="body2">{finding.description}</Typography>
            <Typography variant="body2" color="text.secondary">
              {finding.id} · {finding.nodeCount} affected{' '}
              {finding.nodeCount === 1 ? 'element' : 'elements'}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {finding.nodes.map((node, index) => (
                <Box component="li" key={index} sx={{ mb: 1.5, overflowWrap: 'anywhere' }}>
                  <Typography component="code" variant="body2">
                    {JSON.stringify(node.target)}
                  </Typography>
                  <Box
                    component="pre"
                    sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '0.85rem' }}
                  >
                    {node.html}
                  </Box>
                  {node.failureSummary && (
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {node.failureSummary}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
            {finding.nodes.length < finding.nodeCount && (
              <Typography variant="caption">
                Showing {finding.nodes.length} of {finding.nodeCount} affected elements.
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary">
              {finding.tags
                .filter((tag) => tag.startsWith('wcag') || tag === 'best-practice')
                .join(' · ')}
            </Typography>
            {/* Only known HTTPS rule-documentation URLs become links. */}
            {finding.helpUrl.startsWith('https://dequeuniversity.com/') && (
              <Link href={finding.helpUrl}>Read the axe rule guidance</Link>
            )}
            {lesson && <Link href={lesson.href}>{lesson.label}</Link>}
          </Stack>
        </Paper>
      );
    })}
  </Stack>
);

const ScannerExample = () => {
  const [targets, setTargets] = useState<Target[]>([]);
  const [selected, setSelected] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [loadingTargets, setLoadingTargets] = useState(true);
  const [running, setRunning] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/targets', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Go audit service unavailable.');
        const data = (await response.json()) as Target[];
        if (!Array.isArray(data) || data.length === 0)
          throw new Error('No audit targets available.');
        setTargets(data);
        setSelected(data[0].id);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Start the local Go audit service, then retry.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingTargets(false);
      });
    return () => {
      controller.abort();
      const request = activeRequest.current;
      activeRequest.current = null;
      request?.abort();
    };
  }, [attempt]);

  const runScan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (running || !selected) return;

    const controller = new AbortController();
    activeRequest.current = controller;
    setRunning(true);
    setError('');
    setReport(null);
    const timer = window.setTimeout(() => controller.abort(), 55_000);
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId: selected }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Audit failed.');
      setReport(data as Report);
    } catch (reason) {
      if (activeRequest.current === controller) {
        setError(
          controller.signal.aborted
            ? 'The scan was cancelled or timed out.'
            : reason instanceof Error
              ? reason.message
              : 'Audit failed.',
        );
      }
    } finally {
      window.clearTimeout(timer);
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setRunning(false);
      }
    }
  };

  return (
    <Box
      component="section"
      id="scanner-case-study"
      aria-labelledby="scanner-title"
      sx={{ scrollMarginTop: 24 }}
    >
      <Stack spacing={1}>
        <Typography id="scanner-title" component="h2" variant="h4" sx={{ fontWeight: 650 }}>
          Website accessibility scanner
        </Typography>
        <Typography color="text.secondary">
          Scan an approved page with a Go-powered headless Chrome service and inspect actionable
          axe-core findings.
        </Typography>
      </Stack>
      <Paper variant="outlined" sx={{ mt: 3, p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3}>
          <Alert severity="info" role="note">
            Local development only. Choose a sample or configure a trusted URL on the server.
            Automated checks cover only part of accessibility; manual testing is still necessary.
          </Alert>
          {loadingTargets && (
            <Typography role="status">Connecting to the audit service…</Typography>
          )}
          {targets.length > 0 && (
            <Box component="form" onSubmit={runScan}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  select
                  fullWidth
                  label="Page to audit"
                  value={selected}
                  disabled={running}
                  onChange={(event) => {
                    setSelected(event.target.value);
                    setReport(null);
                    setError('');
                  }}
                >
                  {targets.map((target) => (
                    <MenuItem key={target.id} value={target.id}>
                      {target.label}
                    </MenuItem>
                  ))}
                </TextField>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={running || !selected}
                  sx={{ flexShrink: 0 }}
                >
                  Run audit
                </Button>
              </Stack>
              {running && (
                <Button onClick={() => activeRequest.current?.abort()} sx={{ mt: 1 }}>
                  Cancel scan
                </Button>
              )}
            </Box>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {!loadingTargets && targets.length === 0 && (
            <Button
              variant="outlined"
              onClick={() => {
                setError('');
                setLoadingTargets(true);
                setAttempt((value) => value + 1);
              }}
              sx={{ alignSelf: 'flex-start' }}
            >
              Retry connection
            </Button>
          )}
          <Box role="status" aria-live="polite" aria-atomic="true">
            {running && (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <CircularProgress size={20} aria-hidden="true" />
                <Typography>Scanning the page…</Typography>
              </Stack>
            )}
            {report && (
              <Typography>
                Audit complete: {report.violations.length} violated rules and{' '}
                {report.incomplete.length} requiring review.
              </Typography>
            )}
          </Box>
          {report && (
            <Stack spacing={3}>
              <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                {report.pageUrl} · {report.engine} · {(report.durationMs / 1000).toFixed(1)} seconds
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                  gap: 1.5,
                }}
              >
                {[
                  { label: 'Passed rules', value: report.passes },
                  { label: 'Violated rules', value: report.violations.length },
                  { label: 'Needs review', value: report.incomplete.length },
                ].map(({ label, value }) => (
                  <Paper key={label} variant="outlined" sx={{ p: 2 }}>
                    <Typography color="text.secondary" variant="body2">
                      {label}
                    </Typography>
                    <Typography variant="h4" component="p">
                      {value}
                    </Typography>
                  </Paper>
                ))}
              </Box>
              <FindingList title="Violations" findings={report.violations} />
              <FindingList title="Manual review" findings={report.incomplete} />
              <Typography color="text.secondary" variant="caption">
                Counts refer to axe rules, not WCAG criteria or a compliance score. Results reflect
                the page state at scan time, including default axe best-practice rules.
              </Typography>
            </Stack>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};

export default ScannerExample;
