import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import PollBlockInfo, { POLL_BLOCK } from './index';
import { PollBlockView } from './View';
import { PollBlockSchema } from './schema';

describe('the poll block', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is registered under the id of the Volto block', () => {
    expect(POLL_BLOCK).toBe('poll');
    expect(PollBlockInfo.id).toBe('poll');
    expect(PollBlockInfo.title).toBe('Poll');
  });

  it('shows the schema of the Volto block: the settings of a latest poll', () => {
    const schema = PollBlockSchema({ formData: { mode: 'latest' } as never });
    expect(schema.fieldsets?.[0].fields).toEqual([
      'mode',
      'show_closed',
      'display',
      'header',
      'show_total',
      'link_poll',
    ]);
  });

  it('adds the poll picker for a chosen poll', () => {
    const schema = PollBlockSchema({ data: { mode: 'chosen' } as never });
    expect(schema.fieldsets?.[0].fields).toContain('poll');
    expect(schema.fieldsets?.[0].fields).not.toContain('show_closed');
  });

  it('shows nothing when there is no poll to show', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('null', {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    );
    const { container } = render(
      <PollBlockView data={{ mode: 'latest' } as never} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('says there is no poll to show in the editor', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('null', {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    );
    render(<PollBlockView data={{ mode: 'latest' } as never} isEditMode />);
    expect(
      await screen.findByText('There is no poll to show.'),
    ).toBeInTheDocument();
  });

  it('shows a chosen poll with its title, and links to it', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    render(
      <PollBlockView
        data={{
          mode: 'chosen',
          poll: [{ '@id': 'http://localhost/news/poll', title: 'Chosen?' }],
        }}
      />,
    );
    expect(
      await screen.findByRole('link', { name: 'Chosen?' }),
    ).toHaveAttribute('href', '/news/poll');
  });
});
