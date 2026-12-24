import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Poll from './Poll';
import type { PollState } from '@plone-collective/polls';

const base: PollState = {
  '@id': 'http://localhost/news/poll',
  uid: 'uid-1',
  state: 'open',
  allow_anonymous: false,
  anonymous_blocked: false,
  show_results: 'after_vote',
  results_graph: 'bar',
  options: [
    { option_id: 0, description: 'Yes' },
    { option_id: 1, description: 'No' },
  ],
  max_choices: 1,
  legend: null,
  shuffle_options: false,
  close_date: null,
  expired: false,
  can_vote: true,
  has_voted: false,
  total_votes: null,
  results: null,
};

const reply = (poll: PollState, status = 200) =>
  new Response(JSON.stringify(poll), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('Poll', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches the poll in the browser and shows the vote form', async () => {
    const fetchMock = vi.fn(async () => reply(base));
    vi.stubGlobal('fetch', fetchMock);
    render(<Poll path="/news/poll" />);
    expect(
      await screen.findByRole('radio', { name: 'Yes' }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/@poll/news/poll',
      expect.anything(),
    );
  });

  it('votes and then says thanks', async () => {
    const voted = {
      ...base,
      has_voted: true,
      total_votes: 1,
      results: [
        { option_id: 0, description: 'Yes', votes: 1, percentage: 1 },
        { option_id: 1, description: 'No', votes: 0, percentage: 0 },
      ],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(base))
      .mockResolvedValueOnce(reply(voted));
    vi.stubGlobal('fetch', fetchMock);
    render(<Poll path="/news/poll" />);
    fireEvent.click(await screen.findByRole('radio', { name: 'Yes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vote' }));
    expect(await screen.findByText('Thanks for your vote')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/@vote/news/poll',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('shows the results of a closed poll, with its title linked', async () => {
    const closed = {
      ...base,
      state: 'closed' as const,
      can_vote: false,
      total_votes: 2,
      results: [
        { option_id: 0, description: 'Yes', votes: 2, percentage: 1 },
        { option_id: 1, description: 'No', votes: 0, percentage: 0 },
      ],
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply(closed)),
    );
    render(<Poll path="/news/poll" title="Question?" linkToPoll showTotal />);
    expect(await screen.findByText('This poll is closed.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Question?' })).toHaveAttribute(
      'href',
      '/news/poll',
    );
    expect(screen.getByText('Total votes:')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('table', { hidden: true })).toBeInTheDocument(),
    );
  });

  it('shows the state of a poll that is not open yet, read only', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply({ ...base, state: 'private', can_vote: false })),
    );
    render(<Poll path="/news/poll" />);
    expect(
      await screen.findByText('This poll is not open yet.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Vote' }),
    ).not.toBeInTheDocument();
  });

  it('says the poll is unavailable when it cannot be fetched', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 404 })),
    );
    render(<Poll path="/news/missing" />);
    expect(await screen.findByText('Nothing to see here')).toBeInTheDocument();
  });

  it('shows the options from the fallback until the state arrives', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    render(
      <Poll
        path="/news/poll"
        fallbackOptions={[{ option_id: 0, description: 'Fallback' }]}
        fallbackLegend="Pick"
      />,
    );
    expect(screen.getByRole('radio', { name: 'Fallback' })).toBeDisabled();
  });

  it('shows only the results when asked to', async () => {
    const withResults = {
      ...base,
      can_vote: false,
      has_voted: null,
      results: [
        { option_id: 0, description: 'Yes', votes: 1, percentage: 1 },
        { option_id: 1, description: 'No', votes: 0, percentage: 0 },
      ],
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply(withResults)),
    );
    render(<Poll path="/news/poll" display="results" />);
    expect(
      await screen.findByRole('heading', { name: 'Partial results' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });
});
