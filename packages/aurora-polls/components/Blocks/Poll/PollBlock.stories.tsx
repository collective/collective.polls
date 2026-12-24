import type { Meta, StoryObj } from '@storybook/react-vite';
import type { BlockEditProps } from '@plone/types';
import { PollBlockView } from './View';
import PollBlockEdit from './Edit';
import { mockPoll } from '../../../testing/mock';

const meta = {
  title: 'Aurora add-on/Poll block',
  component: PollBlockView,
  parameters: { layout: 'padded' },
  args: { data: { mode: 'latest', header: 'Our poll', show_total: true } },
} satisfies Meta<typeof PollBlockView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The latest open poll of the site, shown on a page. */
export const View: Story = {
  decorators: [mockPoll({ state: 'open' })],
};

/** A chosen poll, with its results only. */
export const ResultsOnly: Story = {
  args: {
    data: {
      mode: 'chosen',
      display: 'results',
      poll: [
        {
          '@id': 'http://localhost:3100/news/poll',
          title: 'Where shall we meet?',
        },
      ],
    },
  },
  decorators: [
    mockPoll({ state: 'closed', can_vote: false, total_votes: 0, results: [] }),
  ],
};

/** The block in the editor: no voting, and its settings in the sidebar. */
export const Edit: Story = {
  render: (args) => (
    <PollBlockEdit {...({ data: args.data } as unknown as BlockEditProps)} />
  ),
  decorators: [mockPoll({ state: 'open' })],
};
