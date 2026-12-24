import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import config from '@plone/registry';
import PollResults from './PollResults';
import { GRAPH_COMPONENT } from '../../constants';
import ResultsPie, { slicePath } from '../ResultsPie/ResultsPie';
import ResultsBar from '../ResultsBar/ResultsBar';
import ResultsNumbers from '../ResultsNumbers/ResultsNumbers';

const results = [
  { option_id: 0, description: 'Yes', votes: 3, percentage: 0.75 },
  { option_id: 1, description: 'No', votes: 1, percentage: 0.25 },
];

describe('PollResults', () => {
  it('draws the results with the graph of the poll, under a heading', () => {
    render(<PollResults results={results} graph="numbers" closed />);
    expect(
      screen.getByRole('heading', { name: 'Results' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('draws a multiple choice pie as bars', () => {
    const { container } = render(
      <PollResults results={results} graph="pie" multipleChoice />,
    );
    expect(container.querySelector('.poll-results--bar')).not.toBeNull();
    expect(
      screen.getByRole('heading', { name: 'Partial results' }),
    ).toBeInTheDocument();
  });

  it('falls back to the numbers for an unknown graph', () => {
    render(<PollResults results={results} graph="unknown" />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('draws a graph the registry gives for its type, in place of the built-in one', () => {
    // Kept last: the registration lasts for the rest of the file's run.
    config.registerComponent({
      name: GRAPH_COMPONENT,
      dependencies: ['bar'],
      component: () => <p>Replaced chart</p>,
    });
    render(<PollResults results={results} graph="bar" />);
    expect(screen.getByText('Replaced chart')).toBeInTheDocument();
  });
});

describe('ResultsNumbers', () => {
  it('lists the votes and the percentage of each option', () => {
    render(<ResultsNumbers results={results} />);
    const row = screen.getByRole('rowheader', { name: 'Yes' }).closest('tr')!;
    expect(within(row).getByText('3')).toBeInTheDocument();
    expect(within(row).getByText('75%')).toBeInTheDocument();
  });

  it('can be kept for assistive technology only', () => {
    render(<ResultsNumbers results={results} visuallyHidden />);
    expect(screen.getByRole('table')).toHaveClass('polls-visually-hidden');
  });
});

describe('ResultsBar', () => {
  it('shows the values next to each bar, and the same numbers as a table', () => {
    const { container } = render(<ResultsBar results={results} />);
    expect(container.querySelectorAll('.poll-results-bar__fill')).toHaveLength(
      2,
    );
    expect(
      container.querySelector('.poll-results-bar__value')?.textContent,
    ).toContain('3');
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});

describe('ResultsPie', () => {
  it('draws one slice per option with votes', () => {
    const { container } = render(<ResultsPie results={results} />);
    expect(container.querySelectorAll('path')).toHaveLength(2);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('draws a full circle when one option has every vote', () => {
    const { container } = render(
      <ResultsPie
        results={[results[0], { ...results[1], votes: 0, percentage: 0 }]}
      />,
    );
    expect(container.querySelector('circle[data-option="0"]')).not.toBeNull();
  });

  it('draws an empty circle with no votes', () => {
    const { container } = render(
      <ResultsPie
        results={results.map((r) => ({ ...r, votes: 0, percentage: 0 }))}
      />,
    );
    expect(container.querySelector('.poll-results-pie__empty')).not.toBeNull();
  });

  it('computes the path of a slice', () => {
    expect(slicePath(0, 0.25)).toMatch(/^M 50 50 L 50 0 A 50 50 0 0 1 /);
    expect(slicePath(0, 0.75)).toContain(' 0 1 1 ');
  });
});
