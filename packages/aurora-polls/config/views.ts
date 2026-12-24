import type { ConfigType } from '@plone/registry';
import PollView from '../components/Views/PollView/PollView';
import { POLL_TYPE } from '../constants';

/**
 * Register the view of a poll.
 *
 * @param config The Aurora configuration registry.
 * @returns The same registry.
 */
export default function install(config: ConfigType) {
  config.views.contentTypesViews = {
    ...config.views.contentTypesViews,
    [POLL_TYPE]: PollView,
  };
  return config;
}
