<template>
  <button
    class="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
  >
    <span v-if="$slots.icon" aria-hidden="true" class="text-lg leading-none">
      <slot name="icon" />
    </span>
    <slot />
  </button>
</template>

<script lang="ts" setup></script>

<style></style>
