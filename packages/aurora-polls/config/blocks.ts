import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import PollBlockInfo from '../components/Blocks/Poll';
import { POLL_BLOCK } from '../constants';

/**
 * Register the poll block, which shows a poll in any page. Its data is the
 * data of the Volto block, so a page that moves between the frontends keeps
 * its polls.
 *
 * @param config The Aurora configuration registry.
 * @returns The same registry.
 */
export default function install(config: ConfigType) {
  config.blocks.blocksConfig[POLL_BLOCK] =
    PollBlockInfo as unknown as BlockConfigBase;
  return config;
}
