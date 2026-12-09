import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CreationTarget } from '../../types/index.js';
import { CreationDialog } from './CreationDialog.js';

function renderDialog(onSubmit = vi.fn(), target: CreationTarget = { kind: 'project' }) {
  render(
    <CreationDialog
      target={target}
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

  it('lets a new branch choose one of the four persisted kinds', async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    const onSubmit = renderDialog(submit, { kind: 'root-branch' });
    await user.type(
      screen.getByRole('textbox', { name: 'Nombre de la rama' }),
      'Opción experimental',
    );
    await user.type(screen.getByRole('textbox', { name: 'Descripción' }), 'Evaluar alternativa');
    const branchKind = screen.getByRole('combobox', { name: 'Tipo de rama' });
    expect(screen.getAllByRole('option')).toHaveLength(4);
    await user.selectOptions(branchKind, 'experimental');
    await user.click(screen.getByRole('button', { name: 'Crear rama' }));

    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'branch',
      name: 'Opción experimental',
      description: 'Evaluar alternativa',
      parentBranchId: null,
      branchKind: 'experimental',
    });
  });
});
