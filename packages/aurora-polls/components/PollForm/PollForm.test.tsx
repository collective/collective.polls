import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PollForm from './PollForm';

const options = [
  { option_id: 0, description: 'Yes' },
  { option_id: 1, description: 'No' },
  { option_id: 2, description: 'Maybe' },
];

describe('PollForm', () => {
  it('offers radio buttons for a single choice poll, and votes once one is chosen', () => {
    const onVote = vi.fn();
    render(<PollForm options={options} onVote={onVote} />);
    expect(
      screen.getByRole('radiogroup', { name: 'Select one option' }),
    ).toBeInTheDocument();
    const vote = screen.getByRole('button', { name: 'Vote' });
    expect(vote).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: 'No' }));
    expect(vote).toBeEnabled();
    fireEvent.click(vote);
    expect(onVote).toHaveBeenCalledWith([1]);
  });

  it('offers checkboxes for a multiple choice poll, up to the maximum', () => {
    const onVote = vi.fn();
    render(<PollForm options={options} onVote={onVote} maxChoices={2} />);
    expect(
      screen.getByRole('group', { name: 'Select up to 2 options' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Yes' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Maybe' }));
    expect(screen.getByRole('checkbox', { name: 'No' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Vote' }));
    expect(onVote).toHaveBeenCalledWith([0, 2]);
  });

  it('shows the options without a vote button when read only', () => {
    render(<PollForm options={options} onVote={vi.fn()} readOnly />);
    expect(
      screen.queryByRole('button', { name: 'Vote' }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('uses the legend of the poll when it has one', () => {
    render(
      <PollForm options={options} onVote={vi.fn()} legend="Favourite colour" />,
    );
    expect(
      screen.getByRole('radiogroup', { name: 'Favourite colour' }),
    ).toBeInTheDocument();
  });

  it('does not vote while a vote is in flight', () => {
    const onVote = vi.fn();
    render(<PollForm options={options} onVote={onVote} submitting />);
    fireEvent.click(screen.getByRole('radio', { name: 'Yes' }));
    fireEvent.submit(
      screen.getByRole('button', { name: 'Vote' }).closest('form')!,
    );
    expect(onVote).not.toHaveBeenCalled();
  });
});
