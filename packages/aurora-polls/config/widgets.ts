import type { ConfigType } from '@plone/registry';
import PollOptionsWidget from '../components/Widgets/PollOptionsWidget/PollOptionsWidget';
import { OPTIONS_WIDGET } from '../constants';

/**
 * Register the poll options widget: the widget the backend asks for on a
 * poll's `options` field, through `widget="poll_options"`.
 *
 * @param config The Aurora configuration registry.
 * @returns The same registry.
 */
export default function install(config: ConfigType) {
  config.registerWidget({
    key: 'widget',
    definition: { [OPTIONS_WIDGET]: PollOptionsWidget },
  });
  return config;
}
