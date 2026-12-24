import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from '../../.storybook/test';
import PollForm from './PollForm';

const options = [
  { option_id: 0, description: 'Town hall' },
  { option_id: 1, description: 'The park' },
  { option_id: 2, description: 'The library' },
];

const meta = {
  title: 'Aurora add-on/PollForm',
  component: PollForm,
  args: { options, onVote: fn() },
} satisfies Meta<typeof PollForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A single choice poll: radio buttons. */
export const SingleChoice: Story = {};

/** A multiple choice poll: checkboxes, up to two of them. */
export const MultipleChoice: Story = { args: { maxChoices: 2 } };

/** The options of a poll not open yet, with no vote button. */
export const ReadOnly: Story = { args: { readOnly: true } };

/** A vote in flight: the choices are off. */
export const Submitting: Story = { args: { submitting: true } };
