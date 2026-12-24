import type { Meta, StoryObj } from '@storybook/react-vite';
import ResultsPie from './ResultsPie';

const results = [
  { option_id: 0, description: 'Town hall', votes: 3, percentage: 0.6 },
  { option_id: 1, description: 'The park', votes: 2, percentage: 0.4 },
];

const meta = {
  title: 'Aurora add-on/ResultsPie',
  component: ResultsPie,
  args: { results },
} satisfies Meta<typeof ResultsPie>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** No votes yet: an empty circle. */
export const NoVotes: Story = {
  args: { results: results.map((r) => ({ ...r, votes: 0, percentage: 0 })) },
};
