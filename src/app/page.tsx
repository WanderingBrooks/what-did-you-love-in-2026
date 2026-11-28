import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { BeaverBubble, ButtonLink } from '@/components';
import { YEAR } from '@/lib/config';
import { getIsOpen } from '@/lib/dal';
import { cn } from '@/lib/utils';
import classes from './page.module.css';

// The welcome page: a short note, two ways in, and the beaver
const HomePage = async () => {
  const t = await getTranslations('home');
  const isOpen = await getIsOpen();

  return (
    <main className={classes.page}>
      <div className={classes.note}>
        <h1 className={cn('text-display', classes.title)}>
          {isOpen ? t('title', { year: YEAR }) : t('closedTitle')}
        </h1>
        {isOpen ? (
          <>
            <p className={cn('text-lead', classes.text)}>{t('intro')}</p>
            <p className={cn('text-lead', classes.text)}>{t('intro2')}</p>
          </>
        ) : (
          <p className={cn('text-lead', classes.text)}>{t('closedIntro')}</p>
        )}
        <div className={classes.actions}>
          {isOpen ? (
            <>
              <ButtonLink href="/share">{t('add')}</ButtonLink>
              <Link href="/everyone" className={cn('text-body', classes.link)}>
                {t('browse')}
              </Link>
            </>
          ) : (
            <ButtonLink href="/everyone">{t('closedBrowse')}</ButtonLink>
          )}
        </div>
      </div>
      <BeaverBubble />
    </main>
  );
};

export default HomePage;
