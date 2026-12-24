import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Radio,
  RadioGroup,
} from '@plone/quanta';
import type { PollOption } from '@plone-collective/polls';

export interface PollFormProps {
  /** The options to choose from, in order. */
  options: PollOption[];
  /** Called with the chosen options' ids, in option order. */
  onVote: (optionIds: number[]) => void;
  /** How many options a voter can pick; more than 1 turns on checkboxes. */
  maxChoices?: number;
  /** A vote is in flight. */
  submitting?: boolean;
  /** Show the options without letting anyone vote, as in a preview. */
  disabled?: boolean;
  /** Show only the options, without a vote button, as for a poll not open yet. */
  readOnly?: boolean;
  /**
   * Shown above the options. Empty means "Select one option", or "Select up
   * to n options" for a multiple choice poll.
   */
  legend?: string | null;
}

/**
 * The options of a poll and, unless read-only, a vote button.
 *
 * A single choice poll gets radio buttons, a multiple choice one gets
 * checkboxes, and the unchecked ones turn off once `maxChoices` are checked.
 * The button stays disabled until an option is chosen and while a vote is in
 * flight, so a double click cannot send two votes.
 */
export const PollForm = ({
  options,
  onVote,
  maxChoices = 1,
  submitting = false,
  disabled = false,
  readOnly = false,
  legend,
}: PollFormProps) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<number[]>([]);
  const multiple = maxChoices > 1;
  const full = selected.length >= maxChoices;
  const off = disabled || readOnly;

  const fallback = multiple
    ? t('polls.form.selectUpTo', {
        defaultValue: 'Select up to {{count}} options',
        count: maxChoices,
      })
    : t('polls.form.selectOne', { defaultValue: 'Select one option' });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (selected.length === 0 || submitting || off) return;
    const order = options.map((option) => option.option_id);
    onVote([...selected].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
  };

  const items = options.map((option) => (
    <div key={option.option_id} className="poll-form__option">
      {multiple ? (
        <Checkbox
          value={String(option.option_id)}
          isDisabled={
            off || submitting || (full && !selected.includes(option.option_id))
          }
        >
          {option.description}
        </Checkbox>
      ) : (
        <Radio value={String(option.option_id)} isDisabled={off || submitting}>
          {option.description}
        </Radio>
      )}
    </div>
  ));

  return (
    <form className="poll-form" onSubmit={onSubmit} aria-busy={submitting}>
      {multiple ? (
        <CheckboxGroup
          label={legend || fallback}
          value={selected.map(String)}
          onChange={(values) => setSelected(values.map(Number))}
          isDisabled={off || submitting}
        >
          {items}
        </CheckboxGroup>
      ) : (
        <RadioGroup
          label={legend || fallback}
          value={selected.length ? String(selected[0]) : null}
          onChange={(value) => setSelected([Number(value)])}
          isDisabled={off || submitting}
        >
          {items}
        </RadioGroup>
      )}
      {!readOnly && (
        <Button
          type="submit"
          variant="neutral"
          accent
          isDisabled={disabled || submitting || selected.length === 0}
        >
          {t('polls.form.vote', { defaultValue: 'Vote' })}
        </Button>
      )}
    </form>
  );
};

export default PollForm;
