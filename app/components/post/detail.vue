<template>
  <div class="flex min-w-0 flex-wrap items-center gap-2">
    <h3 class="truncate font-semibold text-slate-800 dark:text-slate-100">
      <slot name="title-article" />
    </h3>
    <slot name="badges" />
  </div>
  <p
    class="mt-1 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400"
  >
    <slot name="meta-description" />
  </p>
  <p class="mt-3 text-xs font-medium text-slate-500 dark:text-slate-500">
    <slot name="category" />
  </p>
  <p class="mt-2 text-xs text-slate-500 dark:text-slate-500">
    <slot name="post-modified" />
  </p>
</template>

<script lang="ts" setup></script>

<style></style>
