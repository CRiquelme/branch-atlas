import { describe, expect, it } from 'vitest';
import { messages } from './es';

describe('Spanish count labels', () => {
  it.each([
    [0, '0 ramas'],
    [1, '1 rama'],
    [3, '3 ramas'],
  ])('formats %i branches as %s', (count, expected) => {
    expect(messages.branchCount(count)).toBe(expected);
  });

  it('formats zero, one, and many tasks', () => {
    expect(messages.branchTaskCount(0, 0)).toBe('0 subramas · 0 tareas');
    expect(messages.branchTaskCount(1, 1)).toBe('1 subramas · 1 tarea');
    expect(messages.branchTaskCount(3, 4)).toBe('3 subramas · 4 tareas');
  });
});
