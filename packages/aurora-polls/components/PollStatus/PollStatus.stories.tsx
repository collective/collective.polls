import type { Meta, StoryObj } from '@storybook/react-vite';
import PollStatus from './PollStatus';

const meta = {
  title: 'Aurora add-on/PollStatus',
  component: PollStatus,
  args: { kinds: ['thanks'] },
} satisfies Meta<typeof PollStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Thanks: Story = {};

/** A warning: anonymous visitors cannot vote. */
export const AnonymousBlocked: Story = {
  args: { kinds: ['anonymousBlocked'] },
};

/** An error: the vote did not go through. */
export const VoteFailed: Story = { args: { kinds: ['voteFailed'] } };
