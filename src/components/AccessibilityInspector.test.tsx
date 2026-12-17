import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { AccessibilityFinding } from '../types/accessibility';
import AccessibilityInspector from './AccessibilityInspector';

describe('AccessibilityInspector', () => {
  it('shows the waiting state when findings are empty', () => {
    render(<AccessibilityInspector findings={[]} />);

    expect(screen.getByRole('heading', { name: 'Live Accessibility Inspector', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('0 findings')).toBeInTheDocument();
    expect(screen.getByText('Waiting for interaction. Open the demonstration dialog to begin.')).toBeInTheDocument();
  });

  it('renders findings as a semantic list with text status', () => {
    const findings: AccessibilityFinding[] = [{
      id: 'dialog-focus',
      status: 'fail',
      title: 'Focus remained outside the dialog',
      description: 'Opening the dialog did not move keyboard focus inside it.',
      impact: 'Keyboard users may continue interacting with background content.',
    }];

    render(<AccessibilityInspector findings={findings} />);

    expect(screen.getByText('1 finding')).toBeInTheDocument();
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();

    const finding = within(list).getByRole('listitem');
    expect(finding).toHaveTextContent('Focus remained outside the dialog');
    expect(finding).toHaveTextContent('Failed');
    expect(finding).toHaveTextContent('User impact: Keyboard users may continue interacting with background content.');
  });
});
