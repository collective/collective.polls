import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import ResultsBar from '../ResultsBar/ResultsBar';
import ResultsNumbers from '../ResultsNumbers/ResultsNumbers';
import ResultsPie from '../ResultsPie/ResultsPie';
import type { PollResult, ResultsGraph } from '@plone-collective/polls';
import { effectiveGraph } from '../../helpers/graphs';

export interface PollResultsProps {
  /** The results, in option order. */
  results: PollResult[];
  /** The poll's `results_graph`. */
  graph: ResultsGraph | string;
  /** The poll is closed: these are its final results. */
  closed?: boolean;
  /** The poll lets a voter pick more than one option. */
  multipleChoice?: boolean;
}

/** The graph components, by graph type. */
export const GRAPHS: Record<
  string,
  ComponentType<{ results: PollResult[] }>
> = {
  bar: ResultsBar,
  pie: ResultsPie,
  numbers: ResultsNumbers,
};

/** The results of a poll, drawn the way the poll asks for. */
export const PollResults = ({
  results,
  graph: requested,
  closed = false,
  multipleChoice = false,
}: PollResultsProps) => {
  const { t } = useTranslation();
  const graph = effectiveGraph(requested, multipleChoice);
  const Graph = GRAPHS[graph] ?? ResultsNumbers;
  return (
    <section className={`poll-results poll-results--${graph}`}>
      <h3 className="poll-results__heading">
        {closed
          ? t('polls.results.final', { defaultValue: 'Results' })
          : t('polls.results.partial', { defaultValue: 'Partial results' })}
      </h3>
      <Graph results={results} />
    </section>
  );
};

export default PollResults;
