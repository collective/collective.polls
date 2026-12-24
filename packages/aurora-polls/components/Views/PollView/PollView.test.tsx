import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import PollView from './PollView';

const routeData = vi.hoisted(() => ({ value: undefined as unknown }));

vi.mock('react-router', () => ({
  useRouteLoaderData: () => routeData.value,
}));

describe('PollView', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the question of a poll, and the poll itself', () => {
    routeData.value = {
      content: {
        '@id': 'http://localhost/news/poll',
        '@type': 'collective.polls.poll',
        title: 'Where to meet?',
        description: 'Pick one',
      },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<PollView />);
    expect(
      screen.getByRole('heading', { name: 'Where to meet?' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Pick one')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows nothing for other content types', () => {
    routeData.value = { content: { '@id': '/news/page', '@type': 'Document' } };
    const { container } = render(<PollView />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows nothing without route data', () => {
    routeData.value = undefined;
    const { container } = render(<PollView />);
    expect(container).toBeEmptyDOMElement();
  });
});
