import { useTranslations } from 'next-intl';
import { CATEGORIES } from '@/lib/categories';
import type { PublicResponse } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Avatar } from '../Avatar/Avatar';
import classes from './pickList.module.css';

type PickListProps = {
  responses: PublicResponse[];
  colorClassFor: (id: string) => string;
  onSelect: (id: string) => void;
};

/** Every pick, grouped by category, each with who picked it and why. */
const PickList = ({ responses, colorClassFor, onSelect }: PickListProps) => {
  const t = useTranslations('categories');

  return (
    <div className={classes.list}>
      {CATEGORIES.map(category => {
        const pickers = responses.filter(response => response.picks[category]);

        if (!pickers.length) {
          return null;
        }

        return (
          <section key={category} className={classes.section}>
            <h2 className={cn('text-eyebrow', classes.heading)}>
              {t(`${category}.label`)}
            </h2>
            {pickers.map(response => {
              const pick = response.picks[category];

              return (
                <button
                  key={response.id}
                  type="button"
                  className={classes.item}
                  onClick={() => onSelect(response.id)}
                >
                  <Avatar
                    emoji={response.emoji}
                    colorClass={colorClassFor(response.id)}
                    size="sm"
                  />
                  <span className={classes.text}>
                    <span className={cn('text-label', classes.title)}>
                      {pick?.title}
                    </span>
                    <span className={cn('text-small', classes.detail)}>
                      {response.name}
                      {pick?.why && (
                        <span className={classes.why}>{` · ${pick.why}`}</span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </section>
        );
      })}
    </div>
  );
};

export { PickList };
