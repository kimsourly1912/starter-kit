// What the notes feature returns. Named fields only: never a whole row.
export interface NoteView {
  id: string;
  title: string;
  body: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface NotePage {
  items: Array<NoteView>;
  nextCursor: string | null;
}

export type NoteAction = "created" | "updated" | "deleted";
