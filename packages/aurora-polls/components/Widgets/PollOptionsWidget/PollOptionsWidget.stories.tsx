import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from '../../../.storybook/test';
import PollOptionsWidget from './PollOptionsWidget';

const meta = {
  title: 'Aurora add-on/PollOptionsWidget',
  component: PollOptionsWidget,
  args: {
    onChange: fn(),
    value: [
      { option_id: 0, description: 'Town hall' },
      { option_id: 1, description: 'The park' },
    ],
  },
} satisfies Meta<typeof PollOptionsWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A new poll: two blank options. */
export const Empty: Story = { args: { value: [] } };

export const Disabled: Story = { args: { disabled: true } };
