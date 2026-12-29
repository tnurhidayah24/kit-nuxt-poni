<template>
  <div class="border-b border-slate-200 dark:border-slate-800">
    <!-- Header -->
    <button
      type="button"
      class="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left text-sm font-medium text-primary transition hover:text-slate-500 dark:text-slate-200 dark:hover:text-slate-400"
      :aria-expanded="isOpen"
      :aria-controls="contentId"
      @click="isOpen = !isOpen"
    >
      <span>{{ title }}</span>

      <SvgIconRight
        class="h-4 w-4 shrink-0 transition-transform duration-200"
        :class="isOpen ? 'rotate-90' : ''"
      />
    </button>

    <!-- Content -->
    <div v-show="isOpen" :id="contentId" class="space-y-3 pb-4">
      <slot />
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    title: string;
    defaultOpen?: boolean;
  }>(),
  {
    defaultOpen: false,
  },
);

const isOpen = ref(props.defaultOpen);
const contentId = useId();
</script>
