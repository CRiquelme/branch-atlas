import { describe, expect, it } from 'vitest';
import { calculateObjectiveProgress } from './objectiveProgress.js';

describe('calculateObjectiveProgress', () => {
  it('calculates rounded completion from checklist tasks', () => {
    expect(
      calculateObjectiveProgress([{ completed: true }, { completed: false }, { completed: false }]),
    ).toEqual({ completed: 1, total: 3, percent: 33 });
  });

  it('returns zero progress for an empty checklist', () => {
    expect(calculateObjectiveProgress([])).toEqual({ completed: 0, total: 0, percent: 0 });
  });
});
