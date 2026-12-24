import type { Meta, StoryObj } from '@storybook/react-vite';
import PollView from './PollView';
import { mockPoll } from '../../../testing/mock';

const meta = {
  title: 'Aurora add-on/PollView',
  component: PollView,
  parameters: { layout: 'padded' },
  args: {
    content: {
      '@id': 'http://localhost:3100/news/poll',
      '@type': 'collective.polls.poll',
      title: 'Where shall we meet?',
      description: 'Pick the place for the next meeting.',
    },
  },
} satisfies Meta<typeof PollView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [mockPoll({ state: 'open' })],
};
