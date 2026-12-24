import type { Meta, StoryObj } from '@storybook/react-vite';
import Poll from './Poll';
import { mockPoll } from '../../testing/mock';

const meta = {
  title: 'Aurora add-on/Poll',
  component: Poll,
  parameters: { layout: 'padded' },
  args: { path: '/news/poll', title: 'Where shall we meet?' },
} satisfies Meta<typeof Poll>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An open poll the visitor can vote in. */
export const Open: Story = {
  decorators: [mockPoll({ state: 'open' })],
};

/** A closed poll, with its results. */
export const Closed: Story = {
  decorators: [
    mockPoll({
      state: 'closed',
      can_vote: false,
      total_votes: 3,
      results: [
        { option_id: 0, description: 'Town hall', votes: 2, percentage: 2 / 3 },
        { option_id: 1, description: 'The park', votes: 1, percentage: 1 / 3 },
      ],
    }),
  ],
  args: { showTotal: true },
};

/** A poll that is not open yet, read only. */
export const NotOpenYet: Story = {
  decorators: [mockPoll({ state: 'private', can_vote: false })],
};

/** Only the results, as a block shows them. */
export const ResultsOnly: Story = {
  decorators: [
    mockPoll({
      state: 'open',
      can_vote: false,
      has_voted: null,
      total_votes: 4,
      results: [
        { option_id: 0, description: 'Town hall', votes: 3, percentage: 0.75 },
        { option_id: 1, description: 'The park', votes: 1, percentage: 0.25 },
      ],
    }),
  ],
  args: { display: 'results', showTotal: true },
};
