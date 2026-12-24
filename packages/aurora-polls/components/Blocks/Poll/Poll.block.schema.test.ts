import { describe, expect, it } from 'vitest';
import { POLL_TYPE } from '@plone-collective/polls';
import { PollBlockSchema } from './schema';

describe('PollBlockSchema', () => {
  it('lets the editor pick only polls', () => {
    const schema = PollBlockSchema({ data: { mode: 'chosen' } as never });
    expect(schema.properties?.poll).toMatchObject({
      selectableTypes: [POLL_TYPE],
    });
  });

  it('defaults to the latest poll and to the poll, not the results', () => {
    const schema = PollBlockSchema();
    expect(schema.properties?.mode).toMatchObject({ default: 'latest' });
    expect(schema.properties?.display).toMatchObject({ default: 'poll' });
  });
});
