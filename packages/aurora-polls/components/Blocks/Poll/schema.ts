import i18n from 'i18next';
import type { BlockSchemaArgs, JSONSchema } from '@plone/types';
import { POLL_TYPE } from '@plone-collective/polls';

/** A translation, with its English text as the default. */
const t = (key: string, defaultValue: string) =>
  i18n.t(key, { defaultValue }) as string;

/**
 * The settings of a poll block, with the field ids of the Volto block, so
 * that the same data works in both frontends.
 *
 * The poll picker appears only for a chosen poll, and the closed-poll
 * fallback only for the latest one.
 *
 * @param args The block schema arguments; the block's data picks the fields.
 */
export function PollBlockSchema(args: BlockSchemaArgs = {}): JSONSchema {
  const chosen = (args.formData ?? args.data)?.mode === 'chosen';
  return {
    title: t('polls.block.title', 'Poll'),
    fieldsets: [
      {
        id: 'default',
        title: t('polls.block.settings', 'Settings'),
        fields: [
          'mode',
          ...(chosen ? ['poll'] : ['show_closed']),
          'display',
          'header',
          'show_total',
          'link_poll',
        ],
      },
    ],
    properties: {
      mode: {
        title: t('polls.block.mode', 'Which poll'),
        description: t(
          'polls.block.modeDescription',
          'Which poll to show in the block.',
        ),
        choices: [
          ['latest', t('polls.block.latest', 'Latest opened poll')],
          ['chosen', t('polls.block.chosen', 'A chosen poll')],
        ],
        default: 'latest',
        noValueOption: false,
      },
      poll: {
        title: t('polls.block.chosenPoll', 'Chosen poll'),
        widget: 'object_browser',
        mode: 'link',
        allowExternals: false,
        selectableTypes: [POLL_TYPE],
      },
      display: {
        title: t('polls.block.display', 'Show'),
        description: t(
          'polls.block.displayDescription',
          'Show only the results to place them apart from the vote. They appear when the poll lets the visitor see them.',
        ),
        choices: [
          ['poll', t('polls.block.displayPoll', 'The poll')],
          ['results', t('polls.block.displayResults', 'Only the results')],
        ],
        default: 'poll',
        noValueOption: false,
      },
      header: {
        title: t('polls.block.header', 'Header'),
        description: t(
          'polls.block.headerDescription',
          'The header for the block. Leave empty for none.',
        ),
      },
      show_total: {
        title: t('polls.block.showTotal', 'Show total votes'),
        description: t(
          'polls.block.showTotalDescription',
          'Show the number of collected votes so far.',
        ),
        type: 'boolean',
        default: true,
      },
      show_closed: {
        title: t('polls.block.showClosed', 'Show closed polls'),
        description: t(
          'polls.block.showClosedDescription',
          'When no poll is open, show the results of the latest closed one instead.',
        ),
        type: 'boolean',
        default: false,
      },
      link_poll: {
        title: t('polls.block.linkPoll', 'Add a link to the poll'),
        type: 'boolean',
        default: true,
      },
    },
    required: [],
  } as JSONSchema;
}

export default PollBlockSchema;
