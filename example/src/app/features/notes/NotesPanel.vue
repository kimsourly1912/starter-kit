<script setup lang="ts">
import { ref } from "vue";
import { readApiError } from "#app/lib/api-error";
import type { ApiErrorView } from "#app/lib/api-error";
import NoteEditor from "./NoteEditor.vue";
import { createNote, loadNotes } from "./notes.api";
import type { NoteItem, NotePage } from "./notes.api";

const { initial } = defineProps<{ initial: NotePage }>();

const notes = ref<Array<NoteItem>>([...initial.items]);
const nextCursor = ref(initial.nextCursor);
const title = ref("");
const body = ref("");
const busy = ref(false);
const problem = ref<ApiErrorView | null>(null);

async function add() {
  busy.value = true;
  problem.value = null;
  try {
    const created = await createNote({ title: title.value, body: body.value });
    notes.value = [created, ...notes.value];
    title.value = "";
    body.value = "";
  } catch (error) {
    problem.value = readApiError({ error });
  } finally {
    busy.value = false;
  }
}

async function loadMore() {
  if (!nextCursor.value) {
    return;
  }
  busy.value = true;
  problem.value = null;
  try {
    const page = await loadNotes({ cursor: nextCursor.value });
    notes.value = [...notes.value, ...page.items];
    nextCursor.value = page.nextCursor;
  } catch (error) {
    problem.value = readApiError({ error });
  } finally {
    busy.value = false;
  }
}

function replace(saved: NoteItem) {
  notes.value = notes.value.map((note) => (note.id === saved.id ? saved : note));
}

function drop(id: string) {
  notes.value = notes.value.filter((note) => note.id !== id);
}
</script>

<template>
  <section class="flex flex-col gap-4">
    <UCard>
      <form class="flex flex-col gap-2" @submit.prevent="add">
        <UInput v-model="title" placeholder="Title" aria-label="New note title" :disabled="busy" />
        <UTextarea v-model="body" placeholder="Write something" aria-label="New note body" />
        <p v-if="problem?.fieldErrors.title" class="text-sm text-error">
          {{ problem.fieldErrors.title }}
        </p>
        <UAlert
          v-else-if="problem"
          color="error"
          :title="problem.message"
          :description="problem.requestId ? `Reference: ${problem.requestId}` : undefined"
        />
        <UButton type="submit" :loading="busy" data-test="add-note">Add note</UButton>
      </form>
    </UCard>

    <p v-if="notes.length === 0" data-test="empty">No notes yet. Add your first one above.</p>
    <NoteEditor
      v-for="note in notes"
      :key="`${note.id}:${note.revision}`"
      :note="note"
      @saved="replace"
      @removed="drop"
    />
    <UButton v-if="nextCursor" variant="outline" :loading="busy" @click="loadMore">
      Load more
    </UButton>
  </section>
</template>
