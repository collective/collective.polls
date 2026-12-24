import type { ConfigType } from '@plone/registry';
import installBlocks from './config/blocks';
import installComponents from './config/components';
import installRoutes from './config/routes';
import installSettings from './config/settings';
import installViews from './config/views';
import installWidgets from './config/widgets';

export {
  POLL_BLOCK,
  POLL_TYPE,
  OPTIONS_WIDGET,
  POLL_COMPONENT,
} from './constants';

/**
 * The polls for Plone Aurora: the poll block, the poll view, the options
 * widget and the resource routes the poll calls from the browser. The data
 * is the data of the Volto add-on, so the content of a Volto site shows as
 * it is. List it in the app's add-ons.
 *
 * @param config The Aurora configuration registry.
 * @returns The same registry.
 */
export default function install(config: ConfigType) {
  installComponents(config);
  installBlocks(config);
  installViews(config);
  installWidgets(config);
  installRoutes(config);
  installSettings(config);

  return config;
}
