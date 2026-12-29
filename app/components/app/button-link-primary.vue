<template>
  <NuxtLink
    :to="localePath(to)"
    class="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 dark:hover:bg-slate-600 select-none"
  >
    <span v-if="$slots.icon" aria-hidden="true" class="text-lg leading-none">
      <slot name="icon" />
    </span>
    <slot />
  </NuxtLink>
</template>

<script lang="ts" setup>
defineProps<{
  to: string;
}>();

const localePath = useLocalePath();
</script>

<style></style>
