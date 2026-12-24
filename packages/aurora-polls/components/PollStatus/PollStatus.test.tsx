import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PollStatus from './PollStatus';
import PollDeadline from '../PollDeadline/PollDeadline';
import TotalVotes from '../TotalVotes/TotalVotes';

describe('PollStatus', () => {
  it('shows each message in a live region', () => {
    render(<PollStatus kinds={['thanks', 'closed']} />);
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('Thanks for your vote');
    expect(region).toHaveTextContent('This poll is closed.');
  });

  it('renders an empty region with no messages', () => {
    render(<PollStatus kinds={[]} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('marks the anonymous warning as a warning', () => {
    const { container } = render(<PollStatus kinds={['anonymousBlocked']} />);
    expect(
      container.querySelector('.poll-status__message--warning'),
    ).not.toBeNull();
  });
});

describe('PollDeadline', () => {
  it('says when voting closes, with the date as a time element', () => {
    const { container } = render(
      <PollDeadline closeDate="2026-12-31T12:00:00Z" locale="en" />,
    );
    expect(container.querySelector('time')).toHaveAttribute(
      'datetime',
      '2026-12-31T12:00:00Z',
    );
    expect(container).toHaveTextContent('Voting closes on');
  });
});

describe('TotalVotes', () => {
  it('shows the number of votes', () => {
    render(<TotalVotes total={1234} />);
    expect(screen.getByText('Total votes:')).toBeInTheDocument();
    expect(screen.getByText(/1.?234/)).toBeInTheDocument();
  });
});
