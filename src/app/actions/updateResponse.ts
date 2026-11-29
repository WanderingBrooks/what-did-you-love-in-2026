'use server';

import { revalidatePath } from 'next/cache';
import { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/prisma';
import { findEditableResponse, isAnswersOpen } from '@/lib/responseAccess';
import {
  type ActionResult,
  type ErrorKey,
  type MyResponse,
  type SubmitResponseInput,
  myResponseSchema,
  submitResponseSchema,
} from '@/lib/types';

/**
 * Replaces your answers with new ones. Only the browser holding the edit
 * key from when you shared can do this. Country and order stay as they were.
 */
const updateResponse = async ({
  id,
  editKey,
  ...input
}: MyResponse & SubmitResponseInput): Promise<ActionResult> => {
  if (!(await isAnswersOpen())) {
    return { success: false, error: 'closed' };
  }

  const mine = myResponseSchema.safeParse({ id, editKey });

  if (!mine.success || !(await findEditableResponse(mine.data))) {
    return { success: false, error: 'notYours' };
  }

  const parsed = submitResponseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: (parsed.error.issues[0]?.message as ErrorKey) ?? 'unknown',
    };
  }

  try {
    await prisma.response.update({
      where: { id: mine.data.id },
      data: {
        name: parsed.data.name,
        emoji: parsed.data.emoji,
        picks: parsed.data.picks,
      },
    });

    revalidatePath('/everyone');

    return { success: true };
  } catch (error) {
    // Someone else has the emoji you switched to
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return { success: false, error: 'emojiTaken' };
    }

    console.error('Failed to update response', error);

    return { success: false, error: 'unknown' };
  }
};

export { updateResponse };
