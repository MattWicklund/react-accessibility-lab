import { ThemeProvider } from '@mui/material/styles';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import theme from '../../theme';
import ModalExample from './ModalExample';

const renderModalExample = () =>
  render(
    <ThemeProvider theme={theme}>
      <ModalExample />
    </ThemeProvider>,
  );

describe('ModalExample', () => {
  it('starts at step 0 with an inaccessible trigger and bounded navigation', () => {
    renderModalExample();

    expect(screen.getByRole('heading', { name: 'Modal Case Study' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open inaccessible dialog' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('shows audit and remediation guidance', async () => {
    const user = userEvent.setup();
    renderModalExample();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Review what happened during your interaction/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Replace the custom overlay with MUI Dialog/)).toBeInTheDocument();
  });

  it('preserves the audit finding separately from the verification finding', async () => {
    const user = userEvent.setup();
    renderModalExample();

    await user.click(screen.getByRole('button', { name: 'Open inaccessible dialog' }));

    expect(screen.getByRole('heading', { name: 'Inaccessible Modal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByText(/Focus remained outside the dialog/)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Close' }));

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    expect(screen.getByText('0 findings')).toBeInTheDocument();
    expect(screen.queryByText('Focus remained outside the dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open accessible dialog' }));

    await waitFor(() => {
      expect(screen.getByText(/Focus moved inside the dialog/)).toBeInTheDocument();
    });

    const dialog = screen.getByRole('dialog', { name: 'Accessible Modal' });
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Back' }));
    }

    expect(screen.getByText(/Focus remained outside the dialog/)).toBeInTheDocument();
  });

  it('observes keyboard escape from the broken dialog and failed Escape dismissal', async () => {
    const user = userEvent.setup();
    renderModalExample();

    await user.click(screen.getByRole('button', { name: 'Open inaccessible dialog' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Focus remained outside'),
    );
    await user.tab({ shift: true });
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Shift + Tab: focus escaped the dialog'),
    );
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Escape did not dismiss'),
    );
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(await screen.findByText('Escape did not dismiss the dialog')).toBeInTheDocument();
    expect(await screen.findByText('Focus did not return to the trigger')).toBeInTheDocument();
  });

  it('observes keyboard containment, Escape dismissal, and focus restoration in the fixed dialog', async () => {
    const user = userEvent.setup();
    renderModalExample();

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    const trigger = screen.getByRole('button', { name: 'Open accessible dialog' });
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Accessible Modal' });
    expect(dialog).toHaveAccessibleDescription(/Try Tab/);

    await user.tab();
    await waitFor(() =>
      expect(within(dialog).getByRole('status')).toHaveTextContent('Tab: focus stayed inside'),
    );
    await user.tab({ shift: true });
    await waitFor(() =>
      expect(within(dialog).getByRole('status')).toHaveTextContent(
        'Shift + Tab: focus stayed inside',
      ),
    );
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    expect(await screen.findByText('Escape dismissed the dialog')).toBeInTheDocument();
    expect(await screen.findByText('Focus returned to the trigger')).toBeInTheDocument();
  });

  it('does not navigate beyond the final step', async () => {
    const user = userEvent.setup();
    renderModalExample();

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    expect(screen.getByRole('button', { name: 'Open accessible dialog' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('clears verification findings without removing audit findings', async () => {
    const user = userEvent.setup();

    renderModalExample();

    await user.click(
      screen.getByRole('button', {
        name: 'Open inaccessible dialog',
      }),
    );

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Focus remained outside the dialog');
    });

    await user.click(screen.getByRole('button', { name: 'Close' }));

    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    await user.click(
      screen.getByRole('button', {
        name: 'Open accessible dialog',
      }),
    );

    const dialog = screen.getByRole('dialog', {
      name: 'Accessible Modal',
    });

    await waitFor(() => {
      expect(within(dialog).getByRole('status')).toHaveTextContent('Focus moved inside the dialog');
    });

    await user.click(within(dialog).getByRole('button', { name: 'Close' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    const row = screen.getByRole('row', {
      name: /initial focus/i,
    });

    const [before, after] = within(row).getAllByRole('cell');

    expect(before).toHaveTextContent('Failed');
    expect(after).toHaveTextContent('Passed');

    const clearButton = screen.getByRole('button', {
      name: /clear (verification )?findings/i,
    });

    await user.click(clearButton);

    expect(before).toHaveTextContent('Failed');
    expect(after).toHaveTextContent('Not tested');
    expect(screen.getByText('0 findings')).toBeInTheDocument();
    expect(clearButton).toHaveFocus();
  });
});
