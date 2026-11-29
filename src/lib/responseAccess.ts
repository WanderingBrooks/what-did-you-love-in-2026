import 'server-only';

import { matchesEditKey } from './editKey';
import { prisma } from './prisma';
import type { Picks } from './types';

// Checks the server actions share. Not in the DAL because actions run on
// demand, so they don't need connection().

/** Whether new answers (and edits) are accepted right now. */
const isAnswersOpen = async () => {
  const setting = await prisma.setting.findUnique({ where: { id: 1 } });

  return !setting?.closesAt || setting.closesAt > new Date();
};

/**
 * The response with this id, if the edit key matches it. Null when the
 * response is gone or the key is wrong.
 */
const findEditableResponse = async ({
  id,
  editKey,
}: {
  id: string;
  editKey: string;
}) => {
  const response = await prisma.response.findUnique({
    where: { id },
    select: { name: true, emoji: true, picks: true, editKeyHash: true },
  });

  if (
    !response ||
    !matchesEditKey({ key: editKey, hash: response.editKeyHash })
  ) {
    return null;
  }

  return {
    name: response.name,
    emoji: response.emoji,
    picks: response.picks as Picks,
  };
};

export { isAnswersOpen, findEditableResponse };
