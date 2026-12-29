<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <DataFilter
      v-model="model"
      :options="tabs"
      label="Filter sumber media"
      scrollable
    />

    <button
      type="button"
      class="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#111519] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
      :disabled="loading"
      @click="emit('refresh')"
    >
      {{ loading ? "Memuat..." : "Muat ulang" }}
    </button>
  </div>
</template>

<script lang="ts" setup>
import type { MediaSource } from "#shared/types/media";

const model = defineModel<MediaSource>({
  required: true,
});

const props = defineProps<{
  unsplashCount: number;
  uploadedCount: number;
  loading: boolean;
}>();

const emit = defineEmits<{
  refresh: [];
}>();

const numberFormatter = new Intl.NumberFormat("id-ID");

function formatCount(value: number) {
  return numberFormatter.format(value);
}

const tabs = computed(() => [
  {
    label: `Unsplash (${formatCount(props.unsplashCount)})`,
    value: "unsplash" as const,
  },
  {
    label: `Diunggah (${formatCount(props.uploadedCount)})`,
    value: "uploaded" as const,
  },
]);
</script>
