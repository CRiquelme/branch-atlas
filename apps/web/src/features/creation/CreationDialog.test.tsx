import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CreationDialog } from './CreationDialog.js';

function renderDialog(onSubmit = vi.fn()) {
  render(
    <CreationDialog
      target={{ kind: 'project' }}
      busy={false}
      error=""
      parentBranchName={null}
      restoreFocusTarget={() => null}
      onClose={vi.fn()}
      onDismissError={vi.fn()}
      onSubmit={onSubmit}
    />,
  );
  return onSubmit;
}

describe('CreationDialog', () => {
  afterEach(cleanup);

  it('renders an accessible dialog and submits the entered project', async () => {
    const user = userEvent.setup();
    const onSubmit = renderDialog();

    expect(screen.getByRole('dialog', { name: 'Crear proyecto' })).toBeInTheDocument();
    const name = screen.getByRole('textbox', { name: 'Nombre' });
    await user.type(name, 'Atlas');
    await user.click(screen.getByRole('button', { name: 'Crear proyecto' }));

    expect(onSubmit).toHaveBeenCalledWith({ kind: 'project', name: 'Atlas' });
  });

  it('requires a name before accepting the form', async () => {
    const user = userEvent.setup();
    const onSubmit = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Crear proyecto' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toBeInvalid();
  });
});
