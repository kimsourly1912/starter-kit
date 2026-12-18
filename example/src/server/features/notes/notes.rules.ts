// Pure rules for notes. No database, so they are easy to test.

export const DEFAULT_PAGE_SIZE = 20;

export interface NoteCursor {
  createdAt: string;
  id: string;
}

export interface EncodeCursorInput {
  cursor: NoteCursor;
}

export function encodeCursor(input: EncodeCursorInput): string {
  const { cursor } = input;
  return btoa(JSON.stringify([cursor.createdAt, cursor.id]));
}

export interface DecodeCursorInput {
  value: string;
}

// A cursor the server did not make reads as "no cursor": the list starts again from the top.
export function decodeCursor(input: DecodeCursorInput): NoteCursor | null {
  const { value } = input;
  try {
    const parsed: unknown = JSON.parse(atob(value));
    if (
      Array.isArray(parsed) &&
      parsed.length === 2 &&
      typeof parsed[0] === "string" &&
      typeof parsed[1] === "string"
    ) {
      return { createdAt: parsed[0], id: parsed[1] };
    }
  } catch {
    return null;
  }
  return null;
}
