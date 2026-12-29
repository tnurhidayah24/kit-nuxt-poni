<template>
  <div
    class="flex flex-col items-center justify-center px-6 py-12 text-center sm:py-16"
  >
    <div
      class="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
    >
      <slot name="icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="h-7 w-7"
          aria-hidden="true"
        >
          <path d="M22 12h-6l-2 3h-4l-2-3H2" />
          <path
            d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
          />
        </svg>
      </slot>
    </div>

    <h3 class="text-base font-semibold text-slate-800 dark:text-slate-100">
      {{ title }}
    </h3>

    <p
      v-if="description"
      class="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400"
    >
      {{ description }}
    </p>

    <div
      v-if="$slots.action"
      class="mt-5 flex flex-wrap items-center justify-center gap-2"
    >
      <slot name="action" />
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  title: string;
  description?: string;
}>();
</script>
