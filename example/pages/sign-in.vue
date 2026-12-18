<script setup lang="ts">
import { ref } from "vue";
import { auth } from "void/client";

const mode = ref<"sign-in" | "sign-up">("sign-in");
const name = ref("");
const email = ref("");
const password = ref("");
const busy = ref(false);
const problem = ref<string | null>(null);

async function submit() {
  busy.value = true;
  problem.value = null;
  const result =
    mode.value === "sign-in"
      ? await auth.signIn.email({ email: email.value, password: password.value })
      : await auth.signUp.email({ name: name.value, email: email.value, password: password.value });
  busy.value = false;
  if (result.error) {
    problem.value = result.error.message ?? "Could not sign in. Check your email and password.";
    return;
  }
  window.location.assign("/");
}

function toggleMode() {
  mode.value = mode.value === "sign-in" ? "sign-up" : "sign-in";
}
</script>

<template>
  <UContainer class="flex max-w-md flex-col gap-4 py-16">
    <h1 class="text-2xl font-semibold">{{ mode === "sign-in" ? "Sign in" : "Create account" }}</h1>
    <form class="flex flex-col gap-3" data-test="sign-in-form" @submit.prevent="submit">
      <UInput v-if="mode === 'sign-up'" v-model="name" placeholder="Name" aria-label="Name" />
      <UInput v-model="email" type="email" placeholder="Email" aria-label="Email" />
      <UInput v-model="password" type="password" placeholder="Password" aria-label="Password" />
      <UAlert v-if="problem" color="error" :title="problem" />
      <UButton type="submit" :loading="busy">
        {{ mode === "sign-in" ? "Sign in" : "Create account" }}
      </UButton>
    </form>
    <UButton variant="link" @click="toggleMode">
      {{ mode === "sign-in" ? "New here? Create an account" : "Have an account? Sign in" }}
    </UButton>
  </UContainer>
</template>
