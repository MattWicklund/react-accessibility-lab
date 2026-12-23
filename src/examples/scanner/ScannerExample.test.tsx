import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ScannerExample from './ScannerExample';

afterEach(() => vi.unstubAllGlobals());

describe('ScannerExample', () => {
  it('requests an approved target and shows actual returned rule details', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 'broken', label: 'Broken report' }],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pageUrl: 'Broken report',
          engine: 'axe-core test',
          passes: 3,
          durationMs: 200,
          incomplete: [],
          violations: [
            {
              id: 'color-contrast',
              impact: 'serious',
              help: 'Text must have sufficient contrast',
              description: 'Check the foreground and background colors.',
              helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast',
              tags: ['wcag2aa'],
              nodeCount: 1,
              nodes: [
                { target: ['p'], html: '<p>Report</p>', failureSummary: 'Increase contrast.' },
              ],
            },
          ],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ScannerExample />);
    await user.click(await screen.findByRole('button', { name: 'Run audit' }));

    expect(await screen.findByText('Text must have sufficient contrast')).toBeVisible();
    expect(screen.getByText('Increase contrast.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Color contrast case study' })).toHaveAttribute(
      'href',
      '#contrast-case-study',
    );
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/scan',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ targetId: 'broken' }),
      }),
    );
  });

  it('offers retry when the Go service is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<ScannerExample />);
    expect(await screen.findByText('Start the local Go audit service, then retry.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Retry connection' })).toBeVisible();
  });
});
