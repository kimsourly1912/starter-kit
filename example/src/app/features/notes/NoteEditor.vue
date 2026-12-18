<script setup lang="ts">
import { ref } from "vue";
import { readApiError } from "#app/lib/api-error";
import type { ApiErrorView } from "#app/lib/api-error";
import { removeNote, saveNote } from "./notes.api";
import type { NoteItem } from "./notes.api";

const { note } = defineProps<{ note: NoteItem }>();
const emit = defineEmits<{ saved: [note: NoteItem]; removed: [id: string] }>();

const title = ref(note.title);
const body = ref(note.body);
const busy = ref(false);
const problem = ref<ApiErrorView | null>(null);

async function save() {
  busy.value = true;
  problem.value = null;
  try {
    const saved = await saveNote({
      id: note.id,
      expectedRevision: note.revision,
      title: title.value,
      body: body.value,
    });
    emit("saved", saved);
  } catch (error) {
    // On 409 the user's text stays in the form, so nothing they typed is lost.
    problem.value = readApiError({ error });
  } finally {
    busy.value = false;
  }
}

async function remove() {
  busy.value = true;
  problem.value = null;
  try {
    await removeNote({ id: note.id, expectedRevision: note.revision });
    emit("removed", note.id);
  } catch (error) {
    problem.value = readApiError({ error });
  } finally {
    busy.value = false;
  }
}

function reload() {
  window.location.reload();
}
</script>

<template>
  <UCard data-test="note">
    <div class="flex flex-col gap-2">
      <UInput v-model="title" aria-label="Title" :disabled="busy" />
      <UTextarea v-model="body" aria-label="Body" :disabled="busy" />
      <UAlert
        v-if="problem?.code === 'REVISION_CONFLICT'"
        color="warning"
        title="Someone else changed this note"
        description="Your text is still here. Reload to see their change, then edit again."
        :actions="[{ label: 'Reload', onClick: reload }]"
      />
      <UAlert
        v-else-if="problem"
        color="error"
        :title="problem.message"
        :description="problem.requestId ? `Reference: ${problem.requestId}` : undefined"
      />
      <div class="flex gap-2">
        <UButton :loading="busy" @click="save">Save</UButton>
        <UButton color="error" variant="ghost" :disabled="busy" @click="remove">Delete</UButton>
      </div>
    </div>
  </UCard>
</template>
