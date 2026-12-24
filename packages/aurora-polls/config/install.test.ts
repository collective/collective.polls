import { describe, expect, it } from 'vitest';
import type { ConfigType } from '@plone/registry';
import install from '../index';
import { POLL_TYPE } from '../constants';

/** A registry with only what the add-on writes to. */
function fakeConfig() {
  const registered: {
    name?: string;
    key?: string;
    definition?: unknown;
    path?: string;
  }[] = [];
  const config = {
    blocks: { blocksConfig: {} as Record<string, unknown> },
    views: { contentTypesViews: {} as Record<string, unknown> },
    registerComponent: (options: { name: string }) => registered.push(options),
    registerWidget: (options: { key: string; definition: unknown }) =>
      registered.push(options),
    registerRoute: (options: { path: string }) => registered.push(options),
    settings: { contentIcons: {} as Record<string, unknown> },
  };
  return {
    config: config as unknown as ConfigType & typeof config,
    registered,
  };
}

describe('the Aurora add-on', () => {
  it('registers the block, the view, the widget, the components and the routes', () => {
    const { config, registered } = fakeConfig();
    const result = install(config);
    expect(result).toBe(config);
    expect(Object.keys(config.blocks.blocksConfig)).toEqual(['poll']);
    expect(Object.keys(config.views.contentTypesViews)).toEqual([POLL_TYPE]);
    expect(registered.map((r) => r.name ?? r.key ?? r.path)).toEqual([
      'Poll',
      'PollResultsGraph',
      'PollResultsGraph',
      'PollResultsGraph',
      'widget',
      '@poll',
      '@vote',
      '@poll-latest',
    ]);
  });

  it('registers a results graph for each graph type, as Volto does', () => {
    const { config, registered } = fakeConfig();
    install(config);
    const graphs = registered
      .filter((r) => r.name === 'PollResultsGraph')
      .map((r) => (r as { dependencies?: string[] }).dependencies?.[0]);
    expect(graphs).toEqual(['bar', 'pie', 'numbers']);
  });

  it('gives polls their icon in the content icons', () => {
    const { config } = fakeConfig();
    install(config);
    expect(Object.keys(config.settings.contentIcons)).toEqual([POLL_TYPE]);
  });

  it('keeps the views the app already has', () => {
    const { config } = fakeConfig();
    config.views.contentTypesViews = { Other: () => null };
    install(config);
    expect(Object.keys(config.views.contentTypesViews)).toEqual([
      'Other',
      POLL_TYPE,
    ]);
  });
});
