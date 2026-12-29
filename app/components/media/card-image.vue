<template>
  <button
    v-for="media in items"
    :key="media.id"
    type="button"
    :title="media.filename || media.alt"
    :aria-label="`Pilih media: ${media.filename || media.alt}`"
    :aria-pressed="selectedId === media.id"
    class="group relative block aspect-4/3 w-full cursor-pointer overflow-hidden rounded-lg border bg-slate-100 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:bg-slate-800/80 dark:focus-visible:ring-slate-100"
    :class="
      selectedId === media.id
        ? 'border-slate-900 ring-2 ring-slate-900/20 dark:border-slate-100 dark:ring-slate-100/25'
        : 'border-slate-200 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600'
    "
    @click="emit('select', media)"
  >
    <NuxtImg
      :src="media.url"
      :alt="media.alt"
      class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
      loading="lazy"
    />

    <!-- Subtle active indicator dot -->
    <span
      v-if="selectedId === media.id"
      aria-hidden="true"
      class="absolute left-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-2.5"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>

    <!-- Compact usage count badge -->
    <span
      v-if="media.postCount > 0"
      class="absolute bottom-1.5 right-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium leading-none tabular-nums text-white backdrop-blur-xs"
    >
      {{ numberFormatter.format(media.postCount) }}
    </span>
  </button>
</template>

<script lang="ts" setup>
import type { MediaData } from "#shared/types/media";

defineProps<{
  items: MediaData[];
  selectedId?: string | null;
}>();

const emit = defineEmits<{
  select: [media: MediaData];
}>();

const numberFormatter = new Intl.NumberFormat("id-ID");
</script>
