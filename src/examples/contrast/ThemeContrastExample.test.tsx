import { ThemeProvider } from '@mui/material/styles';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import theme from '../../theme';
import ThemeContrastExample from './ThemeContrastExample';

const renderExample = () =>
  render(
    <ThemeProvider theme={theme}>
      <ThemeContrastExample />
    </ThemeProvider>,
  );

const light = () => screen.getByRole('group', { name: 'Light mode contrast' });
const dark = () => screen.getByRole('group', { name: 'Dark mode contrast' });

describe('ThemeContrastExample', () => {
  it('starts in the remediated mode and measures both rendered samples', () => {
    renderExample();

    expect(screen.getByRole('button', { name: 'Use theme-aware colors' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(light()).getByText('12.63:1')).toBeVisible();
    expect(within(light()).getByText('AA passed')).toBeVisible();
    expect(within(dark()).getByText('14.87:1')).toBeVisible();
    expect(within(dark()).getByText('AA passed')).toBeVisible();
    expect(screen.getByText(/Both themes meet the AA contrast requirement/)).toBeVisible();
  });

  it('reproduces a dark theme failure without changing the light sample', async () => {
    const user = userEvent.setup();
    renderExample();
    const lightSample = within(light()).getByText('Your network report is ready to review.');
    const darkSample = within(dark()).getByText('Your network report is ready to review.');
    const button = screen.getByRole('button', { name: 'Reuse light-mode text color' });

    await user.click(button);

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveFocus();
    expect(within(light()).getByText('12.63:1')).toBeVisible();
    expect(within(light()).getByText('AA passed')).toBeVisible();
    expect(within(dark()).getByText('1.48:1')).toBeVisible();
    expect(within(dark()).getByText('AA failed')).toBeVisible();
    expect(getComputedStyle(darkSample).color).toBe(getComputedStyle(lightSample).color);
    expect(screen.getByText(/Light mode passes, but dark mode fails/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Use theme-aware colors' }));

    expect(within(dark()).getByText('14.87:1')).toBeVisible();
    expect(within(dark()).getByText('AA passed')).toBeVisible();
    expect(getComputedStyle(darkSample).color).not.toBe(getComputedStyle(lightSample).color);
    expect(within(light()).getByText('12.63:1')).toBeVisible();
  });

  it('leaves the surrounding lab theme unchanged', async () => {
    const user = userEvent.setup();
    renderExample();
    const lightResult = within(light()).getByText('AA passed');
    const before = getComputedStyle(lightResult).color;
    await user.click(screen.getByRole('button', { name: 'Reuse light-mode text color' }));
    expect(getComputedStyle(lightResult).color).toBe(before);
  });
});
