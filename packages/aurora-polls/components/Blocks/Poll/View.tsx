import type { BlockViewProps } from '@plone/types';
import { useTranslation } from 'react-i18next';
import Poll from '../../Poll/Poll';
import useLatestPoll from '../../../hooks/useLatestPoll';
import { pollPath } from '../../../helpers/url';
import type { PollBlockData } from '@plone-collective/polls';

export interface PollBlockViewProps {
  data: PollBlockData;
  /** Path of the content the block is in: the latest poll is searched from its navigation root. */
  context?: string;
  /** Rendered by the block's edit: no voting, and a note when empty. */
  isEditMode?: boolean;
}

/**
 * A poll in any page: the latest open poll of the site, or a chosen one.
 *
 * The poll is displayed by the same component the poll view uses. With no
 * poll to show the block renders nothing, except in the editor.
 */
export const PollBlockView = ({
  data,
  context = '',
  isEditMode = false,
}: PollBlockViewProps) => {
  const { t } = useTranslation();
  const chosen = data.mode === 'chosen';
  const latest = useLatestPoll(context, Boolean(data.show_closed), !chosen);
  const picked = data.poll?.[0];
  const path = chosen ? (picked ? pollPath(picked['@id']) : null) : latest.path;
  const title = chosen ? (picked?.title ?? picked?.Title) : latest.title;

  if (!path) {
    return isEditMode && latest.loaded ? (
      <div className="block poll-block poll-block--empty">
        <p>
          {t('polls.block.empty', {
            defaultValue: 'There is no poll to show.',
          })}
        </p>
      </div>
    ) : null;
  }
  return (
    <div className="block poll-block">
      <Poll
        path={path}
        title={title ?? undefined}
        header={data.header}
        showTotal={data.show_total ?? true}
        linkToPoll={data.link_poll ?? true}
        interactive={!isEditMode}
        display={data.display ?? 'poll'}
      />
    </div>
  );
};

/** The Aurora block view: the data of the block, as the content gives it. */
export const PollBlockRender = (props: BlockViewProps) => (
  <PollBlockView
    data={(props.data ?? {}) as PollBlockData}
    context={pollPath(props.content?.['@id'] ?? '')}
  />
);

export default PollBlockView;
