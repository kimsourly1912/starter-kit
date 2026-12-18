import { userTable } from "@auth-schema";
import { sql } from "void/db";
import { index, integer, sqliteTable, sqliteTrigger, text } from "void/schema-d1";

// ISO 8601 in UTC, so dates leave the server in the format the API standard asks for.
const nowIso = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;

export const notes = sqliteTable(
  "notes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    revision: integer("revision").notNull().default(1),
    createdAt: text("created_at").notNull().default(nowIso),
    updatedAt: text("updated_at").notNull().default(nowIso),
  },
  (table) => [index("notes_user_created_idx").on(table.userId, table.createdAt, table.id)],
);

// Keeps updated_at right for every edit, even one made outside the repository.
export const notesTouch = sqliteTrigger("notes_touch", {
  on: notes,
  timing: "after",
  event: "update",
  of: [notes.title, notes.body],
  run: ({ NEW }) =>
    sql`UPDATE ${notes} SET ${notes.updatedAt} = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE ${notes.id} = ${NEW.id}`,
});

// History of changes. No foreign key on note_id, so the history stays after a note is deleted.
// It goes when the user goes.
export const noteEvents = sqliteTable(
  "note_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    noteId: text("note_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    action: text("action", { enum: ["created", "updated", "deleted"] }).notNull(),
    revision: integer("revision").notNull(),
    createdAt: text("created_at").notNull().default(nowIso),
  },
  (table) => [index("note_events_user_note_idx").on(table.userId, table.noteId)],
);
