'use server';

import { findEditableResponse } from '@/lib/responseAccess';
import {
  type ActionResultWithData,
  type EditableResponse,
  type MyResponse,
  myResponseSchema,
} from '@/lib/types';

/**
 * Your own answers, so the share form can open them for editing. Fails with
 * notYours when the response is gone or the edit key doesn't match.
 */
const getMyResponse = async (
  input: MyResponse,
): Promise<ActionResultWithData<EditableResponse>> => {
  const parsed = myResponseSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: 'notYours' };
  }

  const response = await findEditableResponse(parsed.data);

  if (!response) {
    return { success: false, error: 'notYours' };
  }

  return { success: true, data: response };
};

export { getMyResponse };
