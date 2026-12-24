import type { BlockEditProps } from '@plone/types';
import { PollBlockView } from './View';
import { pollPath } from '../../../helpers/url';
import type { PollBlockData } from '@plone-collective/polls';

/**
 * The poll block in the editor: the poll, without voting. Its settings are
 * the block schema's, which the Aurora block editor shows in the sidebar.
 */
export const PollBlockEdit = (props: BlockEditProps) => (
  <PollBlockView
    data={(props.data ?? {}) as PollBlockData}
    context={pollPath(props.metadata?.['@id'] ?? '')}
    isEditMode
  />
);

export default PollBlockEdit;
