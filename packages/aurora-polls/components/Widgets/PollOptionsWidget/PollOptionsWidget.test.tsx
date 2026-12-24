import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PollOptionsWidget from './PollOptionsWidget';

describe('PollOptionsWidget', () => {
  it('starts with two blank options when there are none', () => {
    render(<PollOptionsWidget onChange={vi.fn()} />);
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
    expect(
      screen.getByText('You need to provide at least two options for a poll.'),
    ).toBeInTheDocument();
  });

  it('keeps the id of an option when its text changes', () => {
    const onChange = vi.fn();
    render(
      <PollOptionsWidget
        onChange={onChange}
        value={[
          { option_id: 7, description: 'Yes' },
          { option_id: 8, description: 'No' },
        ]}
      />,
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Option 1' }), {
      target: { value: 'Sure' },
    });
    expect(onChange).toHaveBeenLastCalledWith([
      { option_id: 7, description: 'Sure' },
      { option_id: 8, description: 'No' },
    ]);
  });

  it('adds, moves and removes options', () => {
    const onChange = vi.fn();
    const value = [
      { option_id: 1, description: 'A' },
      { option_id: 2, description: 'B' },
    ];
    render(<PollOptionsWidget onChange={onChange} value={value} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add Option' }));
    expect(onChange).toHaveBeenLastCalledWith([...value, { description: '' }]);
    fireEvent.click(
      screen.getByRole('button', { name: 'Move option down: Option 1' }),
    );
    expect(onChange).toHaveBeenLastCalledWith([value[1], value[0]]);
    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Option: Option 2' }),
    );
    expect(onChange).toHaveBeenLastCalledWith([value[0]]);
  });

  it('does not allow the first option to move up', () => {
    render(
      <PollOptionsWidget
        onChange={vi.fn()}
        value={[
          { option_id: 1, description: 'A' },
          { option_id: 2, description: 'B' },
        ]}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Move option up: Option 1' }),
    ).toBeDisabled();
  });
});
