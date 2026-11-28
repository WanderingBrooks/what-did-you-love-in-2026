import 'server-only';

import { connection } from 'next/server';
import { prisma } from './prisma';
import type { Picks, PublicResponse } from './types';

// Data Access Layer: the only place pages read the database. Each function
// awaits connection() so the page renders per request instead of being
// prerendered at build time, when there's no database.

/** Whether new answers are accepted right now. */
const getIsOpen = async () => {
  await connection();

  const setting = await prisma.setting.findUnique({ where: { id: 1 } });

  return !setting?.closesAt || setting.closesAt > new Date();
};

/** Everyone's answers, oldest first (bubble colors follow this order). */
const getResponses = async (): Promise<PublicResponse[]> => {
  await connection();

  const responses = await prisma.response.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, emoji: true, country: true, picks: true },
  });

  return responses.map(response => ({
    ...response,
    picks: response.picks as Picks,
  }));
};

/** Emoji already claimed, so the picker can hide them. */
const getTakenEmojis = async () => {
  await connection();

  const responses = await prisma.response.findMany({
    select: { emoji: true },
  });

  return responses.map(response => response.emoji);
};

export { getIsOpen, getResponses, getTakenEmojis };
