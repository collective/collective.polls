import type { BlockConfigBase } from '@plone/types';
import PollBlockEdit from './Edit';
import { PollBlockRender } from './View';
import { PollBlockSchema } from './schema';
import { POLL_BLOCK } from '../../../constants';

/** The block the poll is stored under, as in Volto. */
export { POLL_BLOCK };

const PollBlockInfo = {
  id: POLL_BLOCK,
  title: 'Poll',
  group: 'common',
  view: PollBlockRender,
  edit: PollBlockEdit,
  blockSchema: PollBlockSchema,
} satisfies Partial<BlockConfigBase>;

export default PollBlockInfo;
