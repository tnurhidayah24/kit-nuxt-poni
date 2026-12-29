<template>
  <div
    class="relative flex h-10 items-center border-b border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-800"
  >
    <div class="relative z-10 flex items-center">
      <!-- Delete -->
      <MediaDelete
        v-if="media.source === 'uploaded' && media.filename"
        :filename="media.filename"
        :url="media.url"
        @deleted="emit('deleted', $event)"
        @error="emit('error', $event)"
      />

      <span
        v-else
        :title="t('media.header.cannotDelete')"
        class="flex size-6 shrink-0 cursor-not-allowed items-center justify-center"
      >
        <span class="size-3 rounded-full bg-slate-300 dark:bg-slate-600" />
      </span>

      <!-- Copy -->
      <MediaCopy
        :url="media.url"
        @copied="emit('copied')"
        @error="emit('error', $event)"
      />

      <!-- Preview -->
      <MediaPreview :media="media" />
    </div>

    <!-- Header title -->
    <div
      class="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <span class="font-mono text-xs text-slate-500 dark:text-slate-400">
        {{
          media.source === "unsplash"
            ? t("media.source.unsplash")
            : t("media.source.uploaded")
        }}
      </span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { MediaData } from "#shared/types/media";

import MediaDelete from "./delete.vue";
import MediaCopy from "./copy.vue";
import MediaPreview from "./preview.vue";

const { t } = useI18n();

defineProps<{
  media: MediaData;
}>();

const emit = defineEmits<{
  deleted: [filename: string];
  copied: [];
  error: [message: string];
}>();
</script>
