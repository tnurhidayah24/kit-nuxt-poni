<template>
  <div
    class="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-6 border-b border-slate-200 dark:border-slate-800"
  >
    <div class="min-w-0">
      <slot name="detail" />
    </div>

    <div class="flex flex-wrap items-center gap-1 sm:shrink-0">
      <slot name="action" />
    </div>
  </div>
</template>
