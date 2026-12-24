import { useTranslation } from 'react-i18next';

export interface TotalVotesProps {
  /** The number of votes so far. */
  total: number;
}

/** "Total votes: N". */
export const TotalVotes = ({ total }: TotalVotesProps) => {
  const { t, i18n } = useTranslation();
  return (
    <p className="poll-total-votes">
      {t('polls.totalVotes', { defaultValue: 'Total votes:' })}{' '}
      <strong>
        {new Intl.NumberFormat(i18n.language ?? 'en').format(total)}
      </strong>
    </p>
  );
};

export default TotalVotes;
