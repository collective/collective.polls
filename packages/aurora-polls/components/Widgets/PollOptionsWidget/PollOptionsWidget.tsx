import { useTranslation } from 'react-i18next';
import { Button, Label, TextField } from '@plone/quanta';
import type { PollOption } from '@plone-collective/polls';

/** An option being edited: new ones have no id until the backend gives one. */
export type EditedOption = Omit<PollOption, 'option_id'> & {
  option_id?: number;
};

export interface PollOptionsWidgetProps {
  id?: string;
  name?: string;
  title?: string;
  label?: string;
  description?: string;
  required?: boolean;
  error?: string[];
  disabled?: boolean;
  readOnly?: boolean;
  value?: EditedOption[] | null;
  onChange: (value: EditedOption[]) => void;
}

/** What an empty poll starts with: two blank options. */
const BLANK: EditedOption[] = [{ description: '' }, { description: '' }];

/**
 * Edit the options of a poll: a text input per option, and buttons to add,
 * remove and reorder them.
 *
 * An option keeps its `option_id` through every edit, since votes are
 * counted by it; new options are sent without one, and the backend gives
 * them the next free id.
 */
export const PollOptionsWidget = (props: PollOptionsWidgetProps) => {
  const {
    id = 'poll-options',
    value,
    onChange,
    disabled = false,
    readOnly = false,
  } = props;
  const { t } = useTranslation();
  const off = disabled || readOnly;
  const options = value && value.length > 0 ? value : BLANK;
  const filled = options.filter((o) => o.description.trim()).length;
  const label =
    props.label ??
    props.title ??
    t('polls.widget.options', { defaultValue: 'Options' });

  const edit = (index: number, description: string) =>
    onChange(options.map((o, i) => (i === index ? { ...o, description } : o)));
  const remove = (index: number) =>
    onChange(options.filter((_o, i) => i !== index));
  const move = (index: number, offset: number) => {
    const next = [...options];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  };

  return (
    <div className="poll-options-widget" id={`field-${id}`}>
      <Label>{label}</Label>
      <ol className="poll-options-widget__list">
        {options.map((option, index) => {
          const number = index + 1;
          const name = t('polls.widget.option', {
            defaultValue: 'Option {{number}}',
            number,
          });
          return (
            <li
              key={option.option_id ?? `new-${index}`}
              className="poll-options-widget__item"
            >
              <TextField
                aria-label={name}
                value={option.description}
                isDisabled={off}
                onChange={(description) => edit(index, description)}
              />
              <Button
                type="button"
                variant="neutral"
                aria-label={`${t('polls.widget.up', { defaultValue: 'Move option up' })}: ${name}`}
                isDisabled={off || index === 0}
                onPress={() => move(index, -1)}
              >
                ↑
              </Button>
              <Button
                type="button"
                variant="neutral"
                aria-label={`${t('polls.widget.down', { defaultValue: 'Move option down' })}: ${name}`}
                isDisabled={off || index === options.length - 1}
                onPress={() => move(index, 1)}
              >
                ↓
              </Button>
              <Button
                type="button"
                variant="neutral"
                aria-label={`${t('polls.widget.remove', { defaultValue: 'Delete Option' })}: ${name}`}
                isDisabled={off}
                onPress={() => remove(index)}
              >
                ×
              </Button>
            </li>
          );
        })}
      </ol>
      <Button
        type="button"
        variant="neutral"
        isDisabled={off}
        onPress={() => onChange([...options, { description: '' }])}
      >
        {t('polls.widget.add', { defaultValue: 'Add Option' })}
      </Button>
      {filled < 2 && (
        <p className="poll-options-widget__hint">
          {t('polls.widget.tooFew', {
            defaultValue:
              'You need to provide at least two options for a poll.',
          })}
        </p>
      )}
    </div>
  );
};

export default PollOptionsWidget;
