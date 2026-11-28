'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@/generated/prisma/client';
import { getCountry } from '@/lib/country';
import { prisma } from '@/lib/prisma';
import { allowSubmission } from '@/lib/rateLimit';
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

const isOpen = async () => {
  const setting = await prisma.setting.findUnique({ where: { id: 1 } });

  return !setting?.closesAt || setting.closesAt > new Date();
};

/**
 * Saves one person's answers. Answers can't be edited afterwards. Returns
 * the new response's id so the browser can remember which bubble is theirs.
 */
const submitResponse = async (
  input: SubmitResponseInput,
): Promise<ActionResultWithData<{ id: string }>> => {
  if (!(await isOpen())) {
    return { success: false, error: 'closed' };
  }

  const headerList = await headers();

  if (!allowSubmission({ ip: getIp({ headerList }) })) {
    return { success: false, error: 'tooMany' };
  }

  const parsed = submitResponseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: (parsed.error.issues[0]?.message as ErrorKey) ?? 'unknown',
    };
  }

  try {
    const response = await prisma.response.create({
      data: {
        name: parsed.data.name,
        emoji: parsed.data.emoji,
        country: getCountry({ headerList }),
        picks: parsed.data.picks,
      },
      select: { id: true },
    });

    revalidatePath('/everyone');

    return { success: true, data: { id: response.id } };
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
