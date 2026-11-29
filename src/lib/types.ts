import { z } from 'zod';
import { CATEGORIES, type Category } from './categories';
import { isSingleEmoji } from './emoji';

// Validation messages are keys under `errors` in messages/en.json, so the
// form can show them translated

// trim() must come before min(1): checks run in order, so min-then-trim lets
// a value of only spaces pass
const pickSchema = z.object({
  title: z.string().trim().max(120, 'titleTooLong'),
  why: z.string().trim().max(500, 'whyTooLong').default(''),
});

const submitResponseSchema = z
  .object({
    name: z.string().trim().min(1, 'nameRequired').max(40, 'nameTooLong'),
    emoji: z
      .string()
      .trim()
      .refine(value => isSingleEmoji({ value }), 'emojiInvalid'),
    picks: z.partialRecord(z.enum(CATEGORIES), pickSchema),
  })
  // Categories left blank aren't saved
  .transform(input => ({
    ...input,
    picks: Object.fromEntries(
      Object.entries(input.picks).filter(([, pick]) => pick?.title),
    ) as Picks,
  }))
  .refine(input => Object.keys(input.picks).length > 0, 'pickRequired');

// Identifies your own response: its id plus the secret only your browser has
const myResponseSchema = z.object({
  id: z.uuid('notYours'),
  editKey: z.string().min(1, 'notYours').max(100, 'notYours'),
});

type Pick = { title: string; why: string };
type Picks = Partial<Record<Category, Pick>>;

type SubmitResponseInput = z.input<typeof submitResponseSchema>;
type MyResponse = z.input<typeof myResponseSchema>;

// Your own answer, loaded back into the form for editing
type EditableResponse = { name: string; emoji: string; picks: Picks };

// A response as the browser sees it. No createdAt: order is enough.
type PublicResponse = {
  id: string;
  name: string;
  emoji: string;
  country: string | null;
  picks: Picks;
};

type ErrorKey =
  | 'nameRequired'
  | 'nameTooLong'
  | 'emojiInvalid'
  | 'emojiTaken'
  | 'pickRequired'
  | 'titleTooLong'
  | 'whyTooLong'
  | 'closed'
  | 'tooMany'
  | 'notYours'
  | 'unknown';

/**
 * Return type of server actions that return success or failure.
 * Use ActionResultWithData<T> when the success case includes data.
 */
type ActionResult =
  { success: true; error?: never } | { success: false; error: ErrorKey };

type ActionResultWithData<T> =
  | { success: true; data: T; error?: never }
  | { success: false; error: ErrorKey };

export type {
  Pick,
  Picks,
  SubmitResponseInput,
  MyResponse,
  EditableResponse,
  PublicResponse,
  ErrorKey,
  ActionResult,
  ActionResultWithData,
};
export { submitResponseSchema, myResponseSchema };
