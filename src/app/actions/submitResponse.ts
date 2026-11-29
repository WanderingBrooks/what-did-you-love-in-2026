'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@/generated/prisma/client';
import { getCountry } from '@/lib/country';
import { createEditKey } from '@/lib/editKey';
import { prisma } from '@/lib/prisma';
import { isRateLimited, recordSubmission } from '@/lib/rateLimit';
import { isAnswersOpen } from '@/lib/responseAccess';
import {
  type ActionResultWithData,
  type ErrorKey,
  type SubmitResponseInput,
  submitResponseSchema,
} from '@/lib/types';

const getIp = ({ headerList }: { headerList: Headers }) =>
  headerList.get('cf-connecting-ip') ??
  headerList.get('x-forwarded-for')?.split(',')[0].trim() ??
  'unknown';

/**
 * Saves one person's answers. Returns the new response's id, so the browser
 * can remember which bubble is theirs, and an edit key that lets that
 * browser change the answers later.
 */
const submitResponse = async (
  input: SubmitResponseInput,
): Promise<ActionResultWithData<{ id: string; editKey: string }>> => {
  if (!(await isAnswersOpen())) {
    return { success: false, error: 'closed' };
  }

  const parsed = submitResponseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: (parsed.error.issues[0]?.message as ErrorKey) ?? 'unknown',
    };
  }

  const headerList = await headers();
  const ip = getIp({ headerList });

  if (isRateLimited({ ip })) {
    return { success: false, error: 'tooMany' };
  }

  const editKey = createEditKey();

  try {
    const response = await prisma.response.create({
      data: {
        name: parsed.data.name,
        emoji: parsed.data.emoji,
        country: getCountry({ headerList }),
        picks: parsed.data.picks,
        editKeyHash: editKey.hash,
      },
      select: { id: true },
    });

    recordSubmission({ ip });
    revalidatePath('/everyone');

    return { success: true, data: { id: response.id, editKey: editKey.key } };
  } catch (error) {
    // Someone claimed the same emoji between page load and submit
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return { success: false, error: 'emojiTaken' };
    }

    console.error('Failed to save response', error);

    return { success: false, error: 'unknown' };
  }
};

export { submitResponse };
