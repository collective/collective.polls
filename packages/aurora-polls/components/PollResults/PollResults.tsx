import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import config from '@plone/registry';
import ResultsBar from '../ResultsBar/ResultsBar';
import ResultsNumbers from '../ResultsNumbers/ResultsNumbers';
import ResultsPie from '../ResultsPie/ResultsPie';
import type { PollResult, ResultsGraph } from '@plone-collective/polls';
import { effectiveGraph } from '../../helpers/graphs';
import { GRAPH_COMPONENT } from '../../constants';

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

/**
 * Find the component that draws a graph type.
 *
 * Looked up in the registry as `PollResultsGraph` with the graph type as
 * dependency, so a project can replace a chart without touching this add-on.
 *
 * @param graph The graph type the results are drawn with.
 */
export function graphComponent(
  graph: string,
): ComponentType<{ results: PollResult[] }> {
  const registered = config.getComponent?.({
    name: GRAPH_COMPONENT,
    dependencies: [graph],
  })?.component as ComponentType<{ results: PollResult[] }> | undefined;
  return registered ?? GRAPHS[graph] ?? ResultsNumbers;
}

/** The results of a poll, drawn the way the poll asks for. */
export const PollResults = ({
  results,
  graph: requested,
  closed = false,
  multipleChoice = false,
}: PollResultsProps) => {
  const { t } = useTranslation();
  const graph = effectiveGraph(requested, multipleChoice);
  const Graph = graphComponent(graph);
  return (
    <section className={`poll-results poll-results--${graph}`}>
      <h2 className="poll-results__heading">
        {closed
          ? t('polls.results.final', { defaultValue: 'Results' })
          : t('polls.results.partial', { defaultValue: 'Partial results' })}
      </h2>
      <Graph results={results} />
    </section>
  );
};

export default PollResults;
