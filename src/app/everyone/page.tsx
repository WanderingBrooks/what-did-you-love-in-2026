import { Everyone } from '@/components';
import { getIsOpen, getResponses } from '@/lib/dal';

const EveryonePage = async () => {
  const [responses, isOpen] = await Promise.all([getResponses(), getIsOpen()]);

  return <Everyone responses={responses} isOpen={isOpen} />;
};

export default EveryonePage;
