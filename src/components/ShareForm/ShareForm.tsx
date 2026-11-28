'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { submitResponse } from '@/app/actions/submitResponse';
import { CATEGORIES, type Category } from '@/lib/categories';
import { MY_RESPONSE_KEY, YEAR } from '@/lib/config';
import { DEFAULT_EMOJIS, countryFlag } from '@/lib/emoji';
import type { ErrorKey, Pick } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '../Button/Button';
import { EmojiPicker } from '../EmojiPicker/EmojiPicker';
import classes from './shareForm.module.css';

type ShareFormProps = {
  taken: string[];
  // Two-letter code, or null when we couldn't tell
  country: string | null;
};

const emptyPicks = () =>
  Object.fromEntries(
    CATEGORIES.map(category => [category, { title: '', why: '' }]),
  ) as Record<Category, Pick>;

const rememberMyResponse = ({ id }: { id: string }) => {
  try {
    localStorage.setItem(MY_RESPONSE_KEY, id);
  } catch {
    // Private windows can refuse storage. Your bubble just won't say "you".
  }
};

/** The share form: name, bubble emoji and the seven categories. */
const ShareForm = ({ taken: initialTaken, country }: ShareFormProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [taken, setTaken] = useState(initialTaken);
  const [name, setName] = useState('');

  const [emoji, setEmoji] = useState(
    () => DEFAULT_EMOJIS.find(option => !initialTaken.includes(option)) ?? '',
  );

  const [emojiPicked, setEmojiPicked] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [picks, setPicks] = useState(emptyPicks);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [pending, startTransition] = useTransition();

  const filledCount = CATEGORIES.filter(category =>
    picks[category].title.trim(),
  ).length;

  const countryName = country
    ? new Intl.DisplayNames([locale, 'en'], { type: 'region' }).of(country)
    : null;

  const setPick = ({
    category,
    field,
    value,
  }: {
    category: Category;
    field: keyof Pick;
    value: string;
  }) => {
    setPicks(current => ({
      ...current,
      [category]: { ...current[category], [field]: value },
    }));
  };

  const submit = () => {
    setError(null);

    startTransition(async () => {
      const result = await submitResponse({ name, emoji, picks });

      if (result.success) {
        rememberMyResponse({ id: result.data.id });
        router.push('/everyone');

        return;
      }

      if (result.error === 'emojiTaken') {
        setTaken(current => [...current, emoji]);
        setEmoji('');
      }

      setError(result.error);
    });
  };

  return (
    <div className={classes.form}>
      <h1 className={cn('text-title', classes.title)}>
        {t('share.title', { year: YEAR })}
      </h1>
      <p className={cn('text-body', classes.intro)}>
        {t('share.intro', { year: YEAR })}
      </p>

      <div className={cn(classes.card, name.trim() && classes.filled)}>
        <label htmlFor="name" className={cn('text-label', classes.labelRow)}>
          {t('share.nameLabel')}
          <span className={cn('text-small', classes.hint)}>
            {t('share.nameHint')}
          </span>
        </label>
        <input
          id="name"
          className={classes.input}
          placeholder={t('share.namePlaceholder')}
          autoComplete="given-name"
          maxLength={40}
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <p className={cn('text-small', classes.note)}>
          {countryName &&
            `${t('share.from', {
              flag: countryFlag({ code: country as string }),
              country: countryName,
            })} · `}
          {t('share.final')}
        </p>
      </div>

      <div className={cn(classes.card, emoji && classes.filled)}>
        <span className={cn('text-label', classes.labelRow)}>
          {t('share.emojiLabel')}
          <span className={cn('text-small', classes.hint)}>
            {t('share.emojiHint')}
          </span>
        </span>
        <div className={classes.emojiRow}>
          <button
            type="button"
            className={cn('text-emoji-lg', classes.emojiButton)}
            onClick={() => setPickerOpen(true)}
          >
            {emoji || '?'}
          </button>
          <div className={classes.emojiText}>
            <button
              type="button"
              className={cn('text-label', classes.textButton)}
              onClick={() => setPickerOpen(true)}
            >
              {t('share.chooseEmoji')}
            </button>
            <span
              className={cn('text-small', emojiPicked && classes.confirmed)}
            >
              {emojiPicked && emoji
                ? t('share.emojiYours', { emoji })
                : t('share.emojiNote')}
            </span>
          </div>
        </div>
      </div>

      {CATEGORIES.map(category => {
        const filled = Boolean(picks[category].title.trim());

        return (
          <div
            key={category}
            className={cn(classes.card, filled && classes.filled)}
          >
            <label
              htmlFor={`pick-${category}`}
              className={cn('text-label', classes.labelRow)}
            >
              {t(`categories.${category}.label`)}
              <span
                className={cn(
                  'text-small',
                  classes.hint,
                  filled && classes.added,
                )}
              >
                {filled ? t('share.added') : t('share.optional')}
              </span>
            </label>
            <input
              id={`pick-${category}`}
              className={classes.input}
              placeholder={t(`categories.${category}.placeholder`)}
              maxLength={120}
              value={picks[category].title}
              onChange={event =>
                setPick({ category, field: 'title', value: event.target.value })
              }
            />
            <textarea
              id={`why-${category}`}
              className={cn(classes.input, classes.why)}
              placeholder={t('share.whyPlaceholder')}
              maxLength={500}
              rows={2}
              value={picks[category].why}
              onChange={event =>
                setPick({ category, field: 'why', value: event.target.value })
              }
            />
          </div>
        );
      })}

      <div className={classes.footer}>
        {error && (
          <p className={cn('text-small', classes.error)}>
            {t(`errors.${error}`)}
          </p>
        )}
        <Button className={classes.submit} onClick={submit} disabled={pending}>
          {pending
            ? t('share.submitting')
            : t('share.submit', { count: filledCount })}
        </Button>
      </div>

      {pickerOpen && (
        <EmojiPicker
          taken={taken}
          selected={emoji}
          onPick={picked => {
            setEmoji(picked);
            setEmojiPicked(true);
            setPickerOpen(false);

            if (error === 'emojiTaken' || error === 'emojiInvalid') {
              setError(null);
            }
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
};

export { ShareForm };
