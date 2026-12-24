import type { ConfigType } from '@plone/registry';
import PollIcon from '../components/PollIcon/PollIcon';
import { POLL_TYPE } from '../constants';

/**
 * Give polls their icon wherever Aurora lists content, such as the add menu.
 *
 * @param config The Aurora configuration registry.
 * @returns The same registry.
 */
export default function install(config: ConfigType) {
  config.settings.contentIcons = {
    ...config.settings.contentIcons,
    [POLL_TYPE]: PollIcon,
  };
  return config;
}
