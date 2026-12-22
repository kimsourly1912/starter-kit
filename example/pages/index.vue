<script setup lang="ts">
import { auth } from "void/client";
import { NotesPanel } from "#app/features/notes/index";
import type { Props } from "./index.server";

const { notes } = defineProps<Props>();

async function signOut() {
  await auth.signOut();
  window.location.assign("/sign-in");
}
</script>

<template>
  <UContainer class="flex flex-col gap-6 py-8">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-semibold">Notes</h1>
      <UButton variant="ghost" @click="signOut">Sign out</UButton>
    </header>
    <NotesPanel :initial="notes" />
  </UContainer>
</template>
