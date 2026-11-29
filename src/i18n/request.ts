import { getRequestConfig } from 'next-intl/server';
import { headers } from 'next/headers';

// Browsers can send tags that aren't valid BCP 47 (`*`, `en_US`), which
// make Intl.DisplayNames throw, so fall back to English for those
const toLocale = ({ tag }: { tag: string }) => {
  try {
    return Intl.getCanonicalLocales(tag)[0] ?? 'en';
  } catch {
    return 'en';
  }
};

// English copy only, but the locale still comes from the browser so country
// names (Intl.DisplayNames) show in the visitor's own language
export default getRequestConfig(async () => {
  const headersList = await headers();
  const acceptLanguage = headersList.get('accept-language') ?? 'en';

  const locale = toLocale({
    tag: acceptLanguage.split(',')[0].split(';')[0].trim(),
  });

  return {
    locale,
    messages: (await import('../../messages/en.json')).default,
    timeZone: 'UTC',
  };
});
