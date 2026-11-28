import { getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components';
import classes from './page.module.css';

const NotFound = async () => {
  const t = await getTranslations('notFound');

  return (
    <main className={classes.page}>
      <div className={classes.note}>
        <h1 className="text-display">{t('title')}</h1>
        <div className={classes.actions}>
          <ButtonLink href="/">{t('back')}</ButtonLink>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
