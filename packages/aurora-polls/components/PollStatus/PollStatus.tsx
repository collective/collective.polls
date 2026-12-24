import { useTranslation } from 'react-i18next';
import type { PollStatusKind } from '@plone-collective/polls';

/** The English text of each message, used when no translation is loaded. */
const DEFAULTS: Record<PollStatusKind, string> = {
  thanks: 'Thanks for your vote',
  closed: 'This poll is closed.',
  notOpen: 'This poll is not open yet.',
  alreadyVoted: 'You already voted in this poll.',
  notAllowed: 'You are not authorized to vote',
  anonymousBlocked:
    "Anonymous user won't be able to vote, you forgot to publish the parent folder, you must sent back the poll to private state, publish the parent folder and open the poll again",
  voteFailed: 'Your vote could not be registered. Please try again.',
  unavailable: 'Nothing to see here',
  resultsAfterVote: 'The results will be shown after you vote.',
  resultsWhenClosed: 'The results will be shown when the poll is closed.',
};

/** The level of each message: its color, and its icon. */
const LEVELS: Record<PollStatusKind, 'info' | 'warning' | 'error'> = {
  thanks: 'info',
  closed: 'info',
  notOpen: 'info',
  alreadyVoted: 'info',
  notAllowed: 'info',
  anonymousBlocked: 'warning',
  voteFailed: 'error',
  unavailable: 'info',
  resultsAfterVote: 'info',
  resultsWhenClosed: 'info',
};

export interface PollStatusProps {
  /** The messages to show, in order; none leaves the region empty. */
  kinds: PollStatusKind[];
}

/**
 * The messages of a poll, in a live region.
 *
 * The region is always rendered, even empty, so that screen readers announce
 * a message the moment one appears, such as after voting.
 */
export const PollStatus = ({ kinds }: PollStatusProps) => {
  const { t } = useTranslation();
  return (
    <div className="poll-status" role="status" aria-live="polite">
      {kinds.map((kind) => (
        <p
          key={kind}
          className={`poll-status__message poll-status__message--${LEVELS[kind]}`}
          data-kind={kind}
        >
          {t(`polls.status.${kind}`, { defaultValue: DEFAULTS[kind] })}
        </p>
      ))}
    </div>
  );
};

export default PollStatus;
