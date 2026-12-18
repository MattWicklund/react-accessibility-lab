import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import HeadingExample from './HeadingExample';

describe('HeadingExample', () => {
  it('starts in the safe remediated state and reveals the actual DOM levels', async () => {
    const user = userEvent.setup();
    render(<HeadingExample />);
    const sample = screen.getByRole('region', { name: 'Example analytics report' });

    expect(
      within(sample).getByRole('heading', { name: 'Network performance report', level: 3 }),
    ).toBeInTheDocument();
    expect(within(sample).getAllByRole('heading', { level: 4 })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Reveal document structure' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'Reveal document structure' }));
    expect(screen.getByText('All 3 headings match the intended hierarchy.')).toBeVisible();
  });

  it('keeps the outline revealed and refreshes the actual DOM levels as the mode changes', async () => {
    const user = userEvent.setup();
    render(<HeadingExample />);
    const sample = screen.getByRole('region', { name: 'Example analytics report' });
    await user.click(screen.getByRole('button', { name: 'Reveal document structure' }));
    const originalText = sample.textContent;

    await user.click(screen.getByRole('button', { name: 'Broken structure' }));
    expect(screen.getByText('3 of 3 headings have incorrect levels.')).toBeVisible();
    expect(
      within(sample).getByRole('heading', { name: 'Network performance report', level: 5 }),
    ).toBeInTheDocument();
    expect(
      within(sample).getByRole('heading', { name: 'Download speed', level: 2 }),
    ).toBeInTheDocument();
    expect(within(sample).getByRole('heading', { name: 'Latency', level: 6 })).toBeInTheDocument();
    expect(sample.textContent).toBe(originalText);
    expect(screen.getByRole('button', { name: 'Broken structure' })).toHaveFocus();
    expect(screen.getByRole('heading', { name: 'The engineering fix' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Remediated structure' }));
    expect(screen.getByText('All 3 headings match the intended hierarchy.')).toBeVisible();
    expect(within(sample).getAllByRole('heading', { level: 4 })).toHaveLength(2);
    expect(sample.textContent).toBe(originalText);
    expect(screen.getByRole('button', { name: 'Hide document structure' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
