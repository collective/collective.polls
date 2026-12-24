import { useTranslation } from 'react-i18next';
import {
  formatPercent,
  wholePercents,
  type PollResult,
} from '@plone-collective/polls';

export interface ResultsNumbersProps {
  /** The results, in option order. */
  results: PollResult[];
  /** Keep the table for assistive technology only, as charts do. */
  visuallyHidden?: boolean;
}

/**
 * The results as a table: option, votes and percentage.
 *
 * It is the "numbers" graph, and the accessible twin of the charts.
 */
export const ResultsNumbers = ({
  results,
  visuallyHidden = false,
}: ResultsNumbersProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language ?? 'en';
  const percents = wholePercents(results);
  const classes = ['poll-results-numbers'];
  if (visuallyHidden) classes.push('polls-visually-hidden');
  return (
    <table className={classes.join(' ')}>
      <caption className="polls-visually-hidden">
        {t('polls.results.caption', { defaultValue: 'Poll results' })}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            {t('polls.results.option', { defaultValue: 'Option' })}
          </th>
          <th scope="col">
            {t('polls.results.votes', { defaultValue: 'Votes' })}
          </th>
          <th scope="col">
            {t('polls.results.percentage', { defaultValue: 'Percentage' })}
          </th>
        </tr>
      </thead>
      <tbody>
        {results.map((result, index) => (
          <tr key={result.option_id}>
            <th scope="row">{result.description}</th>
            <td>{result.votes}</td>
            <td>{formatPercent(percents[index], locale)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default ResultsNumbers;
