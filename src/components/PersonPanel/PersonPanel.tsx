'use client';

import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CATEGORIES } from '@/lib/categories';
import { countryFlag } from '@/lib/emoji';
import type { PublicResponse } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Avatar } from '../Avatar/Avatar';
import { ButtonLink } from '../Button/Button';
import classes from './personPanel.module.css';

type PersonPanelProps = {
  person: PublicResponse;
  colorClass: string;
  isMe: boolean;
  // Your own answer, shared from this browser, while answers are open
  canEdit: boolean;
  onClose: () => void;
};

/**
 * One person's picks. A bottom sheet on phones, a panel on the right on
 * desktop.
 */
const PersonPanel = ({
  person,
  colorClass,
  isMe,
  canEdit,
  onClose,
}: PersonPanelProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const categories = CATEGORIES.filter(category => person.picks[category]);

  const countryName = person.country
    ? new Intl.DisplayNames([locale, 'en'], { type: 'region' }).of(
        person.country,
      )
    : null;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className={classes.backdrop} onClick={onClose} />
      <div className={classes.panel}>
        <div className={classes.header}>
          <Avatar emoji={person.emoji} colorClass={colorClass} size="lg" />
          <div className={classes.who}>
            <h2 className={cn('text-heading', classes.name)}>
              {person.name}
              {isMe && (
                <span className={cn('text-small', classes.you)}>
                  {t('everyone.you')}
                </span>
              )}
            </h2>
            <span className={cn('text-small', classes.meta)}>
              {countryName &&
                `${countryFlag({ code: person.country as string })} ${countryName} · `}
              {t('everyone.picks', { count: categories.length })}
            </span>
          </div>
          <button
            type="button"
            className={cn('text-emphasis', classes.close)}
            onClick={onClose}
            title={t('everyone.close')}
          >
            ×
          </button>
        </div>
        {/* Above the picks so it's visible without scrolling */}
        {canEdit && (
          <ButtonLink href="/share" className={classes.edit}>
            {t('everyone.edit')}
          </ButtonLink>
        )}
        {categories.map(category => {
          const pick = person.picks[category];

          return (
            <div key={category} className={classes.pick}>
              <span className={cn('text-eyebrow', classes.category)}>
                {t(`categories.${category}.label`)}
              </span>
              <span className="text-emphasis">{pick?.title}</span>
              {pick?.why && (
                <span className={cn('text-body', classes.why)}>
                  “{pick.why}”
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
};

export { PersonPanel };
