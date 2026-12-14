import { describe, expect, it } from 'vitest';
import { theme } from './index.js';

describe('shared UI theme', () => {
  it('exposes design tokens to the web application', () => {
    expect(theme.color.accent).toBeDefined();
    expect(theme.breakpoint.compact.endsWith('px')).toBe(true);
  });
});
