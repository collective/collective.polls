import type { ConfigType } from '@plone/registry';
import Poll from '../components/Poll/Poll';
import { POLL_COMPONENT } from '../constants';

/**
 * Register the components a project can replace, as the Volto add-on does:
 * `Poll` shows a poll in the poll view and in the poll block alike.
 *
 * @param config The Aurora configuration registry.
 * @returns The same registry.
 */
export default function install(config: ConfigType) {
  config.registerComponent({
    name: POLL_COMPONENT,
    component: Poll,
  });
  return config;
}
