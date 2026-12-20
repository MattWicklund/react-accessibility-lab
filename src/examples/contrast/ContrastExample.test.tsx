import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import theme from '../../theme';
import ContrastExample from './ContrastExample';

const renderExample = () =>
  render(
    <ThemeProvider theme={theme}>
      <ContrastExample />
    </ThemeProvider>,
  );

const headingResults = () => screen.getByRole('group', { name: 'Report heading contrast results' });
const bodyResults = () => screen.getByRole('group', { name: 'Body text contrast results' });

describe('ContrastExample', () => {
  it('starts in the remediated state and reports computed text contrast', () => {
    renderExample();

    expect(screen.getByRole('button', { name: 'Remediated' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(headingResults()).getAllByText('Passed')).toHaveLength(2);
    expect(within(bodyResults()).getAllByText('Passed')).toHaveLength(2);
    expect(within(bodyResults()).getByText('12.63:1')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Both text samples meet AA and AAA');
  });

  it('switches presets without changing the report content or typography', async () => {
    const user = userEvent.setup();
    renderExample();
    const report = screen.getByRole('region', { name: 'Sample network report' });
    const text = report.textContent;
    const heading = within(report).getByRole('heading', { level: 4 });

    await user.click(screen.getByRole('button', { name: 'Low contrast' }));
    expect(within(headingResults()).getAllByText('Failed')).toHaveLength(2);
    expect(within(bodyResults()).getAllByText('Failed')).toHaveLength(2);
    expect(report.textContent).toBe(text);
    expect(getComputedStyle(heading).fontSize).toBe('24px');

    await user.click(screen.getByRole('button', { name: 'Large text only' }));
    expect(within(headingResults()).getByText('Passed')).toBeVisible();
    expect(within(headingResults()).getByText('Failed')).toBeVisible();
    expect(within(bodyResults()).getAllByText('Failed')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent(
      'heading passes AA, but the body text fails',
    );
    expect(screen.getByRole('button', { name: 'Large text only' })).toHaveFocus();
  });

  it('supports direct hex editing, retains the last valid value, and resets both inputs', async () => {
    const user = userEvent.setup();
    renderExample();
    const foreground = screen.getByRole('textbox', { name: 'Text color (hex)' });
    const background = screen.getByRole('textbox', { name: 'Background color (hex)' });
    await user.clear(foreground);
    expect(foreground).toHaveAttribute('aria-invalid', 'true');
    expect(within(bodyResults()).getByText('12.63:1')).toBeVisible();

    await user.type(foreground, '#ffffff');
    expect(foreground).toHaveAttribute('aria-invalid', 'false');
    expect(within(bodyResults()).getByText('1.00:1')).toBeVisible();

    await user.clear(background);
    await user.type(background, '#000000');
    expect(within(bodyResults()).getByText('21.00:1')).toBeVisible();
    expect(within(bodyResults()).getAllByText('Passed')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'Remediated' }));
    expect(foreground).toHaveValue('#333333');
    expect(background).toHaveValue('#ffffff');
    expect(within(bodyResults()).getByText('12.63:1')).toBeVisible();
  });

  it('updates measurements when a native color picker changes', () => {
    renderExample();
    fireEvent.change(screen.getByLabelText('Pick text color'), { target: { value: '#ffffff' } });
    expect(screen.getByRole('textbox', { name: 'Text color (hex)' })).toHaveValue('#ffffff');
    expect(within(headingResults()).getByText('1.00:1')).toBeVisible();
  });
});
