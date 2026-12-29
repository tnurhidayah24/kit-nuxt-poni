<template>
  <section
    class="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#151a20]"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6"
    >
      <h2 class="font-semibold text-slate-900 dark:text-white">
        <slot name="title" />
      </h2>
      <div class="flex flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
    <div>
      <slot />
    </div>
  </section>
</template>

<script lang="ts" setup></script>

<style></style>
