import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ShareForm } from '@/components';
import { getCountry } from '@/lib/country';
import { getIsOpen, getTakenEmojis } from '@/lib/dal';

const SharePage = async () => {
  if (!(await getIsOpen())) {
    redirect('/');
  }

  // The country saved with the answer is read again from the same header on
  // submit; this is only so the form can say where you'll appear from
  const [taken, headerList] = await Promise.all([getTakenEmojis(), headers()]);
  const country = getCountry({ headerList });

  return <ShareForm taken={taken} country={country} />;
};

export default SharePage;
