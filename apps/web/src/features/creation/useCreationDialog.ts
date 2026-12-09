import { useState, type FormEvent } from 'react';
import { CreateBranchSchema, CreateProjectSchema, CreateTaskSchema } from '@branchatlas/shared';
import type {
  CreationFormValues,
  CreationTarget,
  UseCreationDialogOptions,
} from '../../types/index.js';
import { messages } from '../../i18n/es.js';

function text(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

function projectValues(data: FormData): CreationFormValues | null {
  const parsed = CreateProjectSchema.safeParse({
    name: text(data, 'name'),
    description: text(data, 'description') || undefined,
  });
  if (!parsed.success) return null;
  return {
    kind: 'project',
    name: parsed.data.name,
    ...(parsed.data.description ? { description: parsed.data.description } : {}),
  };
}

function branchValues(data: FormData, target: CreationTarget): CreationFormValues | null {
  if (target.kind !== 'root-branch' && target.kind !== 'child-branch') return null;
  const parsed = CreateBranchSchema.safeParse({
    name: text(data, 'name'),
    description: text(data, 'description'),
    branchKind: text(data, 'branchKind') || (target.kind === 'child-branch' ? 'secondary' : 'main'),
    ...(target.kind === 'child-branch' ? { parentId: target.parentBranchId } : {}),
  });
  if (!parsed.success) return null;
  return {
    kind: 'branch',
    name: parsed.data.name,
    description: parsed.data.description,
    parentBranchId: target.kind === 'child-branch' ? target.parentBranchId : null,
    branchKind: parsed.data.branchKind ?? (target.kind === 'child-branch' ? 'secondary' : 'main'),
  };
}

function taskValues(data: FormData, target: CreationTarget): CreationFormValues | null {
  if (target.kind !== 'task') return null;
  const parsed = CreateTaskSchema.safeParse({
    title: text(data, 'title'),
    description: text(data, 'description') || undefined,
  });
  if (!parsed.success) return null;
  return {
    kind: 'task',
    branchId: target.branchId,
    title: parsed.data.title,
    ...(parsed.data.description ? { description: parsed.data.description } : {}),
  };
}

export function useCreationDialog({ target, onSubmit }: UseCreationDialogOptions) {
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values =
      target.kind === 'project'
        ? projectValues(data)
        : target.kind === 'root-branch' || target.kind === 'child-branch'
          ? branchValues(data, target)
          : taskValues(data, target);
    if (!values) return setValidationError(messages.creationValidation);
    setValidationError('');
    await onSubmit(values);
  };

  return { validationError, handleSubmit };
}
