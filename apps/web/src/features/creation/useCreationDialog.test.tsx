import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { CreationTarget } from '../../types/index.js';
import { useCreationDialog } from './useCreationDialog.js';

function submitForm(fields: Record<string, string>) {
  const form = document.createElement('form');
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.name = name;
    input.value = value;
    form.append(input);
  }
  return { preventDefault: vi.fn(), currentTarget: form };
}

describe('useCreationDialog', () => {
  it('validates and sends normalized project values', async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() =>
      useCreationDialog({ target: { kind: 'project' }, onSubmit }),
    );

    await result.current.handleSubmit(
      submitForm({ name: '  Atlas  ', description: '  Goal  ' }) as never,
    );

    expect(onSubmit).toHaveBeenCalledWith({ kind: 'project', name: 'Atlas', description: 'Goal' });
    expect(result.current.validationError).toBe('');
  });

  it('shows a validation message and skips mutation for an invalid name', async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() =>
      useCreationDialog({ target: { kind: 'project' }, onSubmit }),
    );

    await result.current.handleSubmit(submitForm({ name: '   ' }) as never);

    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(result.current.validationError).toBeTruthy());
  });

  it('requires and sends the branch description', async () => {
    const onSubmit = vi.fn();
    const target: CreationTarget = { kind: 'root-branch' };
    const { result } = renderHook(() => useCreationDialog({ target, onSubmit }));

    await result.current.handleSubmit(submitForm({ name: 'Core' }) as never);
    expect(onSubmit).not.toHaveBeenCalled();

    await result.current.handleSubmit(
      submitForm({
        name: ' Core ',
        description: ' Core services ',
        branchKind: 'experimental',
      }) as never,
    );
    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'branch',
      name: 'Core',
      description: 'Core services',
      parentBranchId: null,
      branchKind: 'experimental',
    });
  });

  it('preserves the selected branch target when submitting a task', async () => {
    const onSubmit = vi.fn();
    const target: CreationTarget = { kind: 'task', branchId: 'branch-1' };
    const { result } = renderHook(() => useCreationDialog({ target, onSubmit }));

    await result.current.handleSubmit(submitForm({ title: '  Review  ' }) as never);

    expect(onSubmit).toHaveBeenCalledWith({ kind: 'task', branchId: 'branch-1', title: 'Review' });
  });
});
