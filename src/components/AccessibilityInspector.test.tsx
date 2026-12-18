import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import type { AccessibilityFinding } from '../types/accessibility';
import AccessibilityInspector from './AccessibilityInspector';

describe('AccessibilityInspector', () => {
  it('shows the waiting state when findings are empty', () => {
    render(<AccessibilityInspector findings={[]} />);

    expect(
      screen.getByRole('heading', { name: 'Live Accessibility Inspector', level: 3 }),
    ).toBeInTheDocument();
    expect(screen.getByText('0 findings')).toBeInTheDocument();
    expect(
      screen.getByText('Waiting for interaction. Open the demonstration dialog to begin.'),
    ).toBeInTheDocument();
  });

  it('renders findings as a semantic list with text status', () => {
    const findings: AccessibilityFinding[] = [
      {
        id: 'dialog-focus',
        status: 'fail',
        title: 'Focus remained outside the dialog',
        description: 'Opening the dialog did not move keyboard focus inside it.',
        impact: 'Keyboard users may continue interacting with background content.',
      },
    ];

    render(<AccessibilityInspector findings={findings} totalChecks={6} phase="audit" />);

    expect(screen.getByText('1 failed')).toBeInTheDocument();
    expect(screen.getByText('0 passed')).toBeInTheDocument();
    expect(screen.getByText('5 not tested')).toBeInTheDocument();
    expect(screen.getByText('1 finding')).toBeInTheDocument();
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();

    const finding = within(list).getByRole('listitem');
    expect(finding).toHaveTextContent('Focus remained outside the dialog');
    expect(finding).toHaveTextContent('Failed');
    expect(finding).toHaveTextContent(
      'User impact: Keyboard users may continue interacting with background content.',
    );
  });

  it('renders detailed remediation and verification guidance', async () => {
    const user = userEvent.setup();

    const findings: AccessibilityFinding[] = [
      {
        id: 'dialog-focus',
        status: 'fail',
        title: 'Focus remained outside the dialog',
        description: 'Focus remained on the trigger.',
        expectedBehavior: 'Focus should move inside the dialog.',
        impact: 'Keyboard users may lose context.',
        recommendation: 'Enable dialog focus management.',
        verificationProcedure: 'Inspect document.activeElement.',
        references: [
          {
            label: 'W3C Modal Dialog Pattern',
            href: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
          },
        ],
      },
    ];

    render(<AccessibilityInspector findings={findings} />);

    const finding = screen.getByRole('listitem');

    expect(finding).toHaveTextContent('Observed behavior: Focus remained on the trigger.');

    expect(finding).toHaveTextContent('Expected behavior: Focus should move inside the dialog.');

    expect(finding).toHaveTextContent('User impact: Keyboard users may lose context.');

    const disclosure = within(finding).getByText('Evidence and remediation');

    await user.click(disclosure);

    expect(disclosure.closest('details')).toHaveAttribute('open');

    expect(finding).toHaveTextContent('Recommended remediation: Enable dialog focus management.');

    expect(finding).toHaveTextContent('Verification procedure: Inspect document.activeElement.');

    expect(
      within(finding).getByRole('link', {
        name: 'W3C Modal Dialog Pattern',
      }),
    ).toHaveAttribute('href', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/');
  });

  it('preserves focus and disables clearing when findings are empty', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();

    const findings: AccessibilityFinding[] = [
      {
        id: 'dialog-focus',
        status: 'fail',
        title: 'Focus remained outside the dialog',
        description: 'Focus remained on the trigger.',
      },
    ];

    const { rerender } = render(<AccessibilityInspector findings={findings} onClear={onClear} />);

    const clearButton = screen.getByRole('button', {
      name: /clear findings/i,
    });

    expect(clearButton).toHaveAttribute('aria-disabled', 'false');

    await user.click(clearButton);

    expect(onClear).toHaveBeenCalledTimes(1);

    rerender(<AccessibilityInspector findings={[]} onClear={onClear} />);

    expect(screen.getByText('0 findings')).toHaveAttribute('aria-live', 'polite');

    expect(clearButton).toHaveAttribute('aria-disabled', 'true');
    expect(clearButton).toHaveFocus();

    await user.click(clearButton);

    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
