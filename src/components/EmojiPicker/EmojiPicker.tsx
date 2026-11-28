'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import classes from './emojiPicker.module.css';

type EmojiEntry = {
  emoji: string;
  group: number;
  // Label and tags, lowercased, for searching
  search: string;
};

type RawEmoji = {
  emoji: string;
  label: string;
  tags?: string[];
  group?: number;
  version: number;
};

// Group 2 is skin tone swatches, not emoji people would pick
const SKIPPED_GROUP = 2;
// Newer emoji show as empty boxes on older phones. 15 covers phones from
// roughly 2023 on.
const MAX_EMOJI_VERSION = 15;

// Loaded once, on first open, as its own chunk (about 100 KB gzipped)
let emojiCache: EmojiEntry[] | null = null;

const loadEmojis = async () => {
  if (!emojiCache) {
    const { default: data } = (await import('emojibase-data/en/data.json')) as {
      default: RawEmoji[];
    };

    emojiCache = data
      .filter(
        entry =>
          entry.group !== undefined &&
          entry.group !== SKIPPED_GROUP &&
          entry.version <= MAX_EMOJI_VERSION,
      )
      .map(entry => ({
        emoji: entry.emoji,
        group: entry.group as number,
        search: [entry.label, ...(entry.tags ?? [])].join(' ').toLowerCase(),
      }));
  }

  return emojiCache;
};

type EmojiPickerProps = {
  // Emoji other people already have. Hidden, since they can't be picked.
  taken: string[];
  selected: string;
  onPick: (emoji: string) => void;
  onClose: () => void;
};

/**
 * Full emoji picker with search, shown as a bottom sheet on phones and a
 * floating panel on desktop. Taken emoji are left out.
 */
const EmojiPicker = ({
  taken,
  selected,
  onPick,
  onClose,
}: EmojiPickerProps) => {
  const t = useTranslations('picker');
  const [emojis, setEmojis] = useState<EmojiEntry[] | null>(emojiCache);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  // Once, on open. Only focus search with a mouse: on a touch screen it pops
  // up the keyboard, and when that closes again on your first tap the panel
  // jumps, so the tap can land on a different emoji.
  useEffect(() => {
    loadEmojis().then(setEmojis);

    if (window.matchMedia('(pointer: fine)').matches) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const groups = useMemo(() => {
    if (!emojis) {
      return [];
    }

    const takenSet = new Set(taken);
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    const visible = emojis.filter(
      entry =>
        !takenSet.has(entry.emoji) &&
        words.every(word => entry.search.includes(word)),
    );

    // While searching, show one flat list instead of sections
    if (words.length) {
      return visible.length ? [{ group: null, entries: visible }] : [];
    }

    const byGroup = new Map<number, EmojiEntry[]>();

    visible.forEach(entry => {
      byGroup.set(entry.group, [...(byGroup.get(entry.group) ?? []), entry]);
    });

    return [...byGroup.entries()].map(([group, entries]) => ({
      group,
      entries,
    }));
  }, [emojis, taken, query]);

  return (
    <>
      <div className={classes.backdrop} onClick={onClose} />
      <div className={classes.panel}>
        <div className={classes.head}>
          <input
            ref={searchRef}
            id="emoji-search"
            className={classes.search}
            placeholder={t('search')}
            autoComplete="off"
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
          <button
            type="button"
            className={cn('text-emphasis', classes.close)}
            onClick={onClose}
            title={t('close')}
          >
            ×
          </button>
        </div>
        <div className={classes.scroll}>
          {!emojis && <p className="text-small">{t('loading')}</p>}
          {emojis && !groups.length && (
            <p className="text-small">{t('noMatches')}</p>
          )}
          {groups.map(({ group, entries }) => (
            <section key={group ?? 'results'} className={classes.section}>
              {group !== null && (
                <h3 className={cn('text-eyebrow', classes.groupName)}>
                  {t(`groups.${group}`)}
                </h3>
              )}
              <div className={classes.grid}>
                {entries.map(entry => (
                  <button
                    key={entry.emoji}
                    type="button"
                    className={cn(
                      'text-emoji-md',
                      classes.emoji,
                      entry.emoji === selected && classes.selected,
                    )}
                    onClick={() => onPick(entry.emoji)}
                  >
                    {entry.emoji}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
};

export { EmojiPicker };
