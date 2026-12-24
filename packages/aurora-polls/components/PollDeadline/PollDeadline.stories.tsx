import type { Meta, StoryObj } from '@storybook/react-vite';
import PollDeadline from './PollDeadline';

const meta = {
  title: 'Aurora add-on/PollDeadline',
  component: PollDeadline,
  args: { closeDate: '2027-01-31T18:00:00Z', locale: 'en' },
} satisfies Meta<typeof PollDeadline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
