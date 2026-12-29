<template>
  <div
    class="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700 dark:bg-slate-800"
  >
    <div class="text-sm text-slate-600 dark:text-slate-300">
      <slot />
    </div>

    <div
      v-if="$slots.detail"
      class="text-xs text-slate-500 dark:text-slate-400 lg:text-right"
    >
      <slot name="detail" />
    </div>
  </div>
</template>
