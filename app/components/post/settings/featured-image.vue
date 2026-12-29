<template>
  <div class="min-w-0 space-y-3">
    <!-- Empty State -->
    <button
      v-if="!thumbnail"
      type="button"
      class="flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:bg-slate-800"
      @click="isImageOpen = true"
    >
      <SvgIconImage class="h-6 w-6" />

      <span>{{ t("featuredImage.set") }}</span>
    </button>

    <!-- Selected Image -->
    <template v-else>
      <!-- Image Preview -->
      <div
        class="aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
      >
        <img
          :src="thumbnail.url"
          :alt="thumbnail.alt"
          class="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </div>

      <!-- Image Actions -->
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-primary transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          @click="isImageOpen = true"
        >
          {{ t("featuredImage.replace") }}
        </button>

        <button
          type="button"
          class="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-950/30"
          @click="removeImage"
        >
          {{ t("featuredImage.remove") }}
        </button>
      </div>

      <!-- Alt Text -->
      <label class="block space-y-1.5">
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
          {{ t("featuredImage.altLabel") }}
        </span>

        <textarea
          v-model="thumbnail.alt"
          rows="3"
          :placeholder="t('featuredImage.altPlaceholder')"
          class="block w-full resize-y rounded-lg border border-slate-200 bg-transparent p-3 text-sm text-primary outline-none transition placeholder:text-slate-400 focus:border-slate-400 dark:border-slate-700 dark:text-slate-200"
        />
      </label>

      <!-- Photographer Information -->
      <div
        v-if="thumbnail.photographer || thumbnail.source_url"
        class="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800"
      >
        <div v-if="thumbnail.photographer" class="space-y-1">
          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ t("featuredImage.photographer") }}
          </p>

          <p class="wrap-break-word text-sm text-primary dark:text-slate-200">
            {{ thumbnail.photographer }}
          </p>
        </div>

        <a
          v-if="thumbnail.source_url"
          :href="thumbnail.source_url"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-primary hover:underline dark:text-slate-400 dark:hover:text-white"
        >
          <SvgIconLink class="h-3.5 w-3.5" />

          {{ t("featuredImage.viewSource") }}
        </a>
      </div>
    </template>

    <!-- Existing Image Selector -->
    <MediaImage v-model="isImageOpen" @select="handleSelectImage" />
  </div>
</template>

<script lang="ts" setup>
import MediaImage from "../../media/image.vue";

import type { PostTranslation } from "#shared/types/post-detail";
import type { Photo } from "#shared/types/unsplash";

const { t } = useI18n();

const thumbnail = defineModel<PostTranslation["thumbnail"]>({
  required: true,
});

// Image Selector State
const isImageOpen = ref(false);

// Unsplash
const { trackDownload } = useUnsplash();

// Select Featured Image
function handleSelectImage(photo: Photo) {
  thumbnail.value = {
    alt: photo.alt,
    url: photo.url,
    photographer: photo.photographer,
    photographer_url: photo.photographerUrl,
    source_url: photo.sourceUrl,
  };

  isImageOpen.value = false;

  // Track successful image selection.
  void trackDownload(photo);
}

// Remove Featured Image
function removeImage() {
  thumbnail.value = null;
}
</script>
