import { describe, expect, it } from 'vitest';
import { effectiveGraph } from './graphs';

describe('effectiveGraph', () => {
  it('draws a multiple choice pie as bars', () => {
    expect(effectiveGraph('pie', true)).toBe('bar');
  });

  it('keeps the graph of a single choice poll', () => {
    expect(effectiveGraph('pie', false)).toBe('pie');
    expect(effectiveGraph('numbers', true)).toBe('numbers');
  });
});
