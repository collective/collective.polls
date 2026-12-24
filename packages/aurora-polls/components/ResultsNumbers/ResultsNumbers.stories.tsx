import type { Meta, StoryObj } from '@storybook/react-vite';
import ResultsNumbers from './ResultsNumbers';

const results = [
  { option_id: 0, description: 'Town hall', votes: 3, percentage: 0.6 },
  { option_id: 1, description: 'The park', votes: 2, percentage: 0.4 },
];

const meta = {
  title: 'Aurora add-on/ResultsNumbers',
  component: ResultsNumbers,
  args: { results },
} satisfies Meta<typeof ResultsNumbers>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
