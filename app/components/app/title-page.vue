<template>
  <div class="min-w-0 max-w-full">
    <AppTitleActions>
      <slot name="notification" />
    </AppTitleActions>
    <p class="text-sm font-medium uppercase text-secondary">{{ eyebrow }}</p>
    <h1
      id="studio-title"
      class="mt-2 text-3xl font-semibold tracking-tight text-primary dark:text-white sm:text-4xl"
    >
      {{ title }}
    </h1>
    <p
      class="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400 sm:text-base"
    >
      {{ description }}
    </p>
  </div>
</template>

<script lang="ts" setup>
import AppTitleActions from "./title-actions.vue";

defineProps<{
  eyebrow?: string;
  title?: string;
  description?: string;
}>();
</script>

<style scoped></style>
