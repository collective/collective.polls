import type { Decorator } from '@storybook/react-vite';
import type { PollState } from '@plone-collective/polls';

/** A poll as the `@poll` route answers it, with the defaults of an open poll. */
export const pollState = (overrides: Partial<PollState> = {}): PollState => ({
  '@id': 'http://localhost:3100/news/poll',
  uid: 'storybook-poll',
  state: 'open',
  allow_anonymous: false,
  anonymous_blocked: false,
  show_results: 'after_vote',
  results_graph: 'bar',
  options: [
    { option_id: 0, description: 'Town hall' },
    { option_id: 1, description: 'The park' },
    { option_id: 2, description: 'The library' },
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
  ...overrides,
});

/**
 * A story decorator that answers the poll's routes with the given state, so
 * that the poll component shows it, as the backend would.
 *
 * @param overrides The fields of the poll that differ from an open poll.
 */
export const mockPoll = (overrides: Partial<PollState> = {}): Decorator =>
  function MockedPoll(Story) {
    const body = JSON.stringify(pollState(overrides));
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : (input as Request).url;
      if (url.includes('/@poll-latest')) {
        // The newest poll of the site: the story's poll, under its path.
        return new Response(
          JSON.stringify({ path: '/news/poll', title: 'Where shall we meet?' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/@poll/') || url.includes('/@vote/')) {
        return new Response(body, {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return original(input, init);
    };
    return <Story />;
  };
