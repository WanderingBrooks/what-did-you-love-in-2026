import { MY_EDIT_KEY, MY_RESPONSE_KEY } from './config';

// The response this browser shared, kept in localStorage. Private windows
// can refuse storage, so every access is guarded: without it your bubble
// just won't say "you" and you can't edit.

type StoredResponse = { id: string; editKey: string | null };

const readMyResponse = (): StoredResponse | null => {
  try {
    const id = localStorage.getItem(MY_RESPONSE_KEY);

    return id ? { id, editKey: localStorage.getItem(MY_EDIT_KEY) } : null;
  } catch {
    return null;
  }
};

const rememberMyResponse = ({
  id,
  editKey,
}: {
  id: string;
  editKey: string;
}) => {
  try {
    localStorage.setItem(MY_RESPONSE_KEY, id);
    localStorage.setItem(MY_EDIT_KEY, editKey);
  } catch {
    // Nothing to do: see above
  }
};

const forgetMyResponse = () => {
  try {
    localStorage.removeItem(MY_RESPONSE_KEY);
    localStorage.removeItem(MY_EDIT_KEY);
  } catch {
    // Nothing to do: see above
  }
};

export { readMyResponse, rememberMyResponse, forgetMyResponse };
