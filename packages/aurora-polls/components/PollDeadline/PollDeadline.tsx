import { useTranslation } from 'react-i18next';

export interface PollDeadlineProps {
  /** When voting ends, as ISO 8601. */
  closeDate: string;
  /** The language to format the date in; the app's by default. */
  locale?: string;
}

/** "Voting closes on <date>.", in the reader's language and timezone. */
export const PollDeadline = ({ closeDate, locale }: PollDeadlineProps) => {
  const { t, i18n } = useTranslation();
  const language = locale ?? i18n.language ?? 'en';
  const date = new Date(closeDate);
  const formatted = new Intl.DateTimeFormat(language, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
  return (
    <p className="poll-deadline">
      {t('polls.deadline', {
        defaultValue: 'Voting closes on {{date}}.',
        date: formatted,
        interpolation: { escapeValue: false },
      })}{' '}
      <time dateTime={closeDate} className="polls-visually-hidden">
        {formatted}
      </time>
    </p>
  );
};

export default PollDeadline;
