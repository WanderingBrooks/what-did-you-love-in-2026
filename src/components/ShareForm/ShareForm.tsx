'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { getMyResponse } from '@/app/actions/getMyResponse';
import { submitResponse } from '@/app/actions/submitResponse';
import { updateResponse } from '@/app/actions/updateResponse';
import { CATEGORIES, type Category } from '@/lib/categories';
import { YEAR } from '@/lib/config';
import { DEFAULT_EMOJIS, countryFlag } from '@/lib/emoji';
import {
  forgetMyResponse,
  readMyResponse,
  rememberMyResponse,
} from '@/lib/myResponse';
import type { ErrorKey, MyResponse, Pick, Picks } from '@/lib/types';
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

// Saved picks only hold the filled-in categories; the form needs all seven
const toFormPicks = ({ picks }: { picks: Picks }) => ({
  ...emptyPicks(),
  ...Object.fromEntries(
    Object.entries(picks).map(([category, pick]) => [
      category,
      { title: pick?.title ?? '', why: pick?.why ?? '' },
    ]),
  ),
});

/**
 * The share form: name, bubble emoji and the seven categories. When this
 * browser has already shared (and kept its edit key), it opens those
 * answers for editing instead.
 */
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
  // Set when editing your own answer, so submit updates instead of creating
  const [editing, setEditing] = useState<MyResponse | null>(null);
  // Your saved emoji, which the picker should still offer while editing
  const [ownEmoji, setOwnEmoji] = useState<string | null>(null);
  // False until we know whether to show a new form or your answers
  const [ready, setReady] = useState(false);

  // localStorage only exists in the browser, so check it after hydration
  useEffect(() => {
    const mine = readMyResponse();

    if (!mine?.editKey) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReady(true);

      return;
    }

    const key = { id: mine.id, editKey: mine.editKey };

    getMyResponse(key)
      .then(result => {
        if (result.success) {
          setEditing(key);
          setOwnEmoji(result.data.emoji);
          setName(result.data.name);
          setEmoji(result.data.emoji);
          setEmojiPicked(true);
          setPicks(toFormPicks({ picks: result.data.picks }));
        } else if (result.error === 'notYours') {
          // The answer was deleted, so stop treating it as yours
          forgetMyResponse();
        }
      })
      // If loading fails (bad connection, server restarting), show the
      // empty form rather than nothing
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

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

  const showError = ({ error: key }: { error: ErrorKey }) => {
    if (key === 'emojiTaken') {
      setTaken(current => [...current, emoji]);
      setEmoji('');
    }

    setError(key);
  };

  const submit = () => {
    setError(null);

    startTransition(async () => {
      if (editing) {
        const result = await updateResponse({
          ...editing,
          name,
          emoji,
          picks,
        });

        if (result.success) {
          router.push('/everyone');

          return;
        }

        showError({ error: result.error });

        return;
      }

      const result = await submitResponse({ name, emoji, picks });

      if (result.success) {
        rememberMyResponse(result.data);
        router.push('/everyone');

        return;
      }

      showError({ error: result.error });
    });
  };

  if (!ready) {
    return null;
  }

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
        {countryName && (
          <p className={cn('text-small', classes.note)}>
            {t('share.from', {
              flag: countryFlag({ code: country as string }),
              country: countryName,
            })}
          </p>
        )}
      </div>

      <div className={cn(classes.card, emoji && classes.filled)}>
        <span className={cn('text-label', classes.labelRow)}>
          {t('share.emojiLabel')}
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
          {editing && (pending ? t('share.saving') : t('share.save'))}
          {!editing &&
            (pending
              ? t('share.submitting')
              : t('share.submit', { count: filledCount }))}
        </Button>
        <p className={cn('text-small', classes.note, classes.editNote)}>
          {editing ? t('share.editing') : t('share.final')}
        </p>
      </div>

      {pickerOpen && (
        <EmojiPicker
          taken={taken.filter(option => option !== ownEmoji)}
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
