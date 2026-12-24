import type { Meta, StoryObj } from '@storybook/react-vite';
import PollResults from './PollResults';

const results = [
  { option_id: 0, description: 'Town hall', votes: 3, percentage: 0.6 },
  { option_id: 1, description: 'The park', votes: 2, percentage: 0.4 },
];

const meta = {
  title: 'Aurora add-on/PollResults',
  component: PollResults,
  args: { results, graph: 'bar', closed: true },
} satisfies Meta<typeof PollResults>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The results as bars. */
export const Bars: Story = {};

/** The results as a pie chart, with its legend. */
export const Pie: Story = { args: { graph: 'pie' } };

/** The results as a table. */
export const Numbers: Story = { args: { graph: 'numbers' } };

/** Partial results, while the poll is open. */
export const Partial: Story = { args: { closed: false } };
