<template>
  <button
    class="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 dark:hover:bg-slate-600 select-none cursor-pointer"
  >
    <span v-if="$slots.icon" aria-hidden="true" class="text-lg leading-none">
      <slot name="icon" />
    </span>
    <slot />
  </button>
</template>

<script lang="ts" setup>
defineProps<{
  to: string;
}>();
</script>

<style></style>
