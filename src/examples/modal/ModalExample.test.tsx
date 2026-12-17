import { ThemeProvider } from '@mui/material/styles';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import theme from '../../theme';
import ModalExample from './ModalExample';

const renderModalExample = () => render(
  <ThemeProvider theme={theme}>
    <ModalExample />
  </ThemeProvider>,
);

describe('ModalExample', () => {
  it('starts at step 0 with an inaccessible trigger and bounded navigation', () => {
    renderModalExample();

    expect(screen.getByRole('heading', { name: 'Modal Case Study' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open demo dialog' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('shows placeholders on steps 1 and 2', async () => {
    const user = userEvent.setup();
    renderModalExample();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Placeholder content for the audit step.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Placeholder content for the remediation step.')).toBeInTheDocument();
  });

  it('preserves the audit finding separately from the verification finding', async () => {
    const user = userEvent.setup();
    renderModalExample();

    await user.click(screen.getByRole('button', { name: 'Open demo dialog' }));

    expect(screen.getByRole('heading', { name: 'Inaccessible Modal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByText('Focus remained outside the dialog')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Close' }));

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    expect(screen.getByText('0 findings')).toBeInTheDocument();
    expect(screen.queryByText('Focus remained outside the dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open demo dialog' }));

    await waitFor(() => {
      expect(screen.getByText('Focus moved inside the dialog')).toBeInTheDocument();
    });

    const dialog = screen.getByRole('dialog', { name: 'Accessible Modal' });
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Back' }));
    }

    expect(screen.getByText('Focus remained outside the dialog')).toBeInTheDocument();
  });

  it('does not navigate beyond the final step', async () => {
    const user = userEvent.setup();
    renderModalExample();

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    expect(screen.getByRole('button', { name: 'Open demo dialog' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});
