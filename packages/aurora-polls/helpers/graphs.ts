/**
 * The graph type to draw a poll's results with.
 * @module helpers/graphs
 */

/**
 * A pie shows parts of one whole, and the results of a multiple choice poll
 * are shares of voters that add up past 100%: those polls get bars instead.
 *
 * @param graph The poll's `results_graph`.
 * @param multipleChoice The poll lets a voter pick more than one option.
 */
export function effectiveGraph(graph: string, multipleChoice: boolean): string {
  return multipleChoice && graph === 'pie' ? 'bar' : graph;
}
