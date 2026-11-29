'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { BUBBLE_COLOR_COUNT } from '@/lib/config';
import { countryFlag } from '@/lib/emoji';
import { forgetMyResponse, readMyResponse } from '@/lib/myResponse';
import type { PublicResponse } from '@/lib/types';
import { cn } from '@/lib/utils';
import { type BubblePerson, Bubbles } from '../Bubbles/Bubbles';
import { ButtonLink } from '../Button/Button';
import { PersonPanel } from '../PersonPanel/PersonPanel';
import { PickList } from '../PickList/PickList';
import classes from './everyone.module.css';

type EveryoneProps = {
  // Oldest first
  responses: PublicResponse[];
  isOpen: boolean;
};

type View = 'bubbles' | 'list';

/** The Everyone page: a header with flags, then bubbles or the list. */
const Everyone = ({ responses, isOpen }: EveryoneProps) => {
  const t = useTranslations('everyone');
  const [view, setView] = useState<View>('bubbles');
  const [myId, setMyId] = useState<string | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  // False until localStorage has been read. The server can't know whether
  // this browser shared, so anything that depends on it waits for this.
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // localStorage only exists in the browser, so read it after hydration
  useEffect(() => {
    const mine = readMyResponse();

    // Your answer was removed from the database, so stop treating it as yours
    if (mine && !responses.some(response => response.id === mine.id)) {
      forgetMyResponse();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMyId(null);
      setCanEdit(false);
      setLoaded(true);

      return;
    }

    setMyId(mine?.id ?? null);
    setCanEdit(Boolean(mine?.editKey));
    setLoaded(true);
  }, [responses]);

  const colorClassFor = useCallback(
    (id: string) => {
      if (id === myId) {
        return 'bubble-me';
      }

      const index = responses.findIndex(response => response.id === id);

      return `bubble-${index % BUBBLE_COLOR_COUNT}`;
    },
    [responses, myId],
  );

  // Memoized so opening a panel doesn't restart the bubbles
  const people = useMemo<BubblePerson[]>(
    () =>
      responses.map(response => ({
        id: response.id,
        emoji: response.emoji,
        pickCount: Object.keys(response.picks).length,
        colorClass: colorClassFor(response.id),
        isMe: response.id === myId,
      })),
    [responses, myId, colorClassFor],
  );

  const flags = useMemo(() => {
    const counts = new Map<string, number>();

    responses.forEach(({ country }) => {
      if (country) {
        counts.set(country, (counts.get(country) ?? 0) + 1);
      }
    });

    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [responses]);

  const selected = responses.find(response => response.id === selectedId);
  const closePanel = useCallback(() => setSelectedId(null), []);
  const showAddYours = isOpen && loaded && !myId;

  if (!responses.length) {
    return (
      <div className={classes.empty}>
        <p className="text-title">{t('empty')}</p>
        {isOpen && <ButtonLink href="/share">{t('emptyAdd')}</ButtonLink>}
      </div>
    );
  }

  return (
    <div className={cn(classes.page, view === 'bubbles' && classes.fill)}>
      <header className={classes.header}>
        <div className={classes.summary}>
          <h1 className={cn('text-title', classes.title)}>
            {t('title', { count: responses.length })}
          </h1>
          {flags.length > 0 && (
            <div className={cn('text-body', classes.flags)}>
              {flags.map(([country, count]) => (
                <span key={country}>
                  {countryFlag({ code: country })} {count}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className={classes.controls}>
          <div className={classes.toggle}>
            {(['bubbles', 'list'] as const).map(option => (
              <button
                key={option}
                type="button"
                className={cn(
                  'text-label',
                  classes.toggleButton,
                  view === option && classes.active,
                )}
                onClick={() => setView(option)}
              >
                {t(option)}
              </button>
            ))}
          </div>
          {showAddYours && (
            <ButtonLink href="/share" className={classes.addYours}>
              {t('addYours')}
            </ButtonLink>
          )}
        </div>
      </header>

      {/* Wait for localStorage so your bubble is marked before the bubbles
          start, instead of restarting them a moment later */}
      {view === 'bubbles' && loaded && (
        <Bubbles people={people} onSelect={setSelectedId} />
      )}
      {view === 'bubbles' && !loaded && (
        <div className={classes.bubblesPlaceholder} />
      )}
      {view === 'list' && (
        <PickList
          responses={responses}
          colorClassFor={colorClassFor}
          onSelect={setSelectedId}
        />
      )}

      {selected && (
        <PersonPanel
          person={selected}
          colorClass={colorClassFor(selected.id)}
          isMe={selected.id === myId}
          canEdit={isOpen && canEdit && selected.id === myId}
          onClose={closePanel}
        />
      )}
    </div>
  );
};

export { Everyone };
