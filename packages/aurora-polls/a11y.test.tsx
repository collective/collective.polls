import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import PollForm from './components/PollForm/PollForm';
import PollResults from './components/PollResults/PollResults';
import PollOptionsWidget from './components/Widgets/PollOptionsWidget/PollOptionsWidget';
import PollStatus from './components/PollStatus/PollStatus';
import Poll from './components/Poll/Poll';

expect.extend(toHaveNoViolations);

const options = [
  { option_id: 0, description: 'Yes' },
  { option_id: 1, description: 'No' },
];

const results = [
  { option_id: 0, description: 'Yes', votes: 2, percentage: 1 },
  { option_id: 1, description: 'No', votes: 0, percentage: 0 },
];

describe('accessibility', () => {
  it('has no violations in the vote form', async () => {
    const { container } = render(
      <PollForm options={options} onVote={vi.fn()} legend="Pick one" />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations in the multiple choice form', async () => {
    const { container } = render(
      <PollForm options={options} onVote={vi.fn()} maxChoices={2} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations in the results, as bars, pie and numbers', async () => {
    for (const graph of ['bar', 'pie', 'numbers']) {
      const { container, unmount } = render(
        <PollResults results={results} graph={graph} closed />,
      );
      expect(await axe(container)).toHaveNoViolations();
      unmount();
    }
  });

  it('has no violations in the status messages', async () => {
    const { container } = render(
      <PollStatus kinds={['thanks', 'anonymousBlocked']} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations in the options widget', async () => {
    const { container } = render(
      <PollOptionsWidget
        onChange={vi.fn()}
        value={[
          { option_id: 0, description: 'Yes' },
          { option_id: 1, description: 'No' },
        ]}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations in a poll that is still loading', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    const { container } = render(
      <Poll path="/news/poll" title="Question?" fallbackOptions={options} />,
    );
    expect(await axe(container)).toHaveNoViolations();
    vi.unstubAllGlobals();
  });
});
