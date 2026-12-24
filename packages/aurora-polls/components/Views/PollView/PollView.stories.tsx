import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { createMemoryRouter, RouterProvider } from 'react-router';
import PollView from './PollView';
import { mockPoll } from '../../../testing/mock';

/**
 * The view reads the content from the route of the app, as Plone Aurora gives
 * it: a memory router with the root route stands in for it.
 */
const withRootRoute: Decorator = (Story) => (
  <RouterProvider
    router={createMemoryRouter([
      { id: 'root', path: '/', loader: () => null, element: <Story /> },
    ])}
  />
);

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
  decorators: [mockPoll({ state: 'open' }), withRootRoute],
};
