import { describe, expect, it } from 'vitest';
import { pollPath } from './url';

describe('pollPath', () => {
  it.each([
    ['/news/poll', '/news/poll'],
    ['/news/poll/', '/news/poll'],
    ['/news/poll/@poll', '/news/poll'],
    ['news/poll', '/news/poll'],
    ['http://localhost:3100/news/poll', '/news/poll'],
    ['http://localhost:3100/news/poll/@poll', '/news/poll'],
    ['/', ''],
    ['', ''],
  ])('gives the same path for %s', (input, expected) => {
    expect(pollPath(input)).toBe(expected);
  });
});
