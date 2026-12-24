import type { Meta, StoryObj } from '@storybook/react-vite';
import TotalVotes from './TotalVotes';

const meta = {
  title: 'Aurora add-on/TotalVotes',
  component: TotalVotes,
  args: { total: 1234 },
} satisfies Meta<typeof TotalVotes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
