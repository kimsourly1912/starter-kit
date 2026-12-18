import { listNotes } from "#server/features/notes";
import { requireActor } from "#server/auth/index";
import { defineHandler } from "void";
import type { InferProps } from "void";

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const actor = requireActor({ context: c, policy: "note.read", signInPath: "/sign-in" });
  const notes = await listNotes({ actor });
  return { notes };
});
