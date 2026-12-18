import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import HeadingExample from './HeadingExample';

describe('HeadingExample', () => {
  it('starts with the remediated heading structure and inspects actual DOM levels', async () => {
    const user = userEvent.setup();
    render(<HeadingExample />);
    const sample = screen.getByRole('region', { name: 'Example analytics report' });

    expect(
      within(sample).getByRole('heading', { name: 'Network performance report', level: 3 }),
    ).toBeInTheDocument();
    expect(within(sample).getAllByRole('heading', { level: 4 })).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Inspect heading structure' }));
    expect(
      screen.getByText('The observed outline matches the sample hierarchy.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Broken structure' }));
    expect(
      screen.queryByText('The observed outline matches the sample hierarchy.'),
    ).not.toBeInTheDocument();
    expect(
      within(sample).getByRole('heading', { name: 'Network performance report', level: 5 }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Inspect heading structure' }));
    expect(
      screen.getByText('The observed heading levels do not match the sample hierarchy.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remediated structure' }));
    expect(
      within(sample).getByRole('heading', { name: 'Network performance report', level: 3 }),
    ).toBeInTheDocument();
  });
});
