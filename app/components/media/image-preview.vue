<template>
  <div class="min-h-0 overflow-y-auto p-4 sm:p-6">
    <div class="mx-auto space-y-6">
      <!-- 2-Column Layout: Media Info (Left) & Image + Alt Text (Right) -->
      <div class="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        <!-- Left Column: Media Information -->
        <div class="space-y-2 md:col-span-5">
          <h3 class="text-sm font-medium text-slate-700 dark:text-slate-200">
            {{ t("editorImage.preview.infoTitle") }}
          </h3>

          <dl
            class="divide-y divide-slate-200 rounded-xl border border-slate-200 text-sm dark:divide-slate-700 dark:border-slate-700"
          >
            <!-- Source -->
            <div class="flex items-start justify-between gap-4 px-4 py-3">
              <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                {{ t("editorImage.preview.sourceLabel") }}
              </dt>

              <dd class="min-w-0 wrap-break-word text-right font-medium">
                <a
                  v-if="isUnsplash && photo.sourceUrl"
                  :href="getAttributionUrl(photo.sourceUrl)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-slate-700 underline underline-offset-2 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
                >
                  {{ t("editorImage.tabs.unsplash") }}
                </a>

                <span v-else class="text-slate-700 dark:text-slate-200">
                  {{
                    isUnsplash
                      ? t("editorImage.tabs.unsplash")
                      : t("editorImage.tabs.uploaded")
                  }}
                </span>
              </dd>
            </div>

            <!-- Photographer -->
            <div class="flex items-start justify-between gap-4 px-4 py-3">
              <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                {{ t("editorImage.preview.photographerLabel") }}
              </dt>

              <dd class="min-w-0 wrap-break-word text-right font-medium">
                <a
                  v-if="photo.photographer && photo.photographerUrl"
                  :href="getAttributionUrl(photo.photographerUrl)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-slate-700 underline underline-offset-2 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
                >
                  {{ photo.photographer }}
                </a>

                <span v-else class="text-slate-700 dark:text-slate-200">
                  {{ photo.photographer || "—" }}
                </span>
              </dd>
            </div>

            <!-- Resolution -->
            <div class="flex items-start justify-between gap-4 px-4 py-3">
              <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                {{ t("editorImage.preview.resolutionLabel") }}
              </dt>

              <dd
                class="min-w-0 wrap-break-word text-right font-medium text-slate-700 dark:text-slate-200"
              >
                {{ dimensionsText }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Right Column: Preview Image + Alt Text -->
        <div class="space-y-5 md:col-span-7">
          <!-- Preview Image -->
          <div
            class="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-[#111519]"
          >
            <img
              :src="photo.url"
              :alt="alt"
              class="max-h-[45dvh] w-full object-contain"
              decoding="async"
              @load="handleImageLoad"
            />
          </div>

          <!-- Alt Text -->
          <div class="space-y-2">
            <label
              for="editor-image-alt"
              class="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {{ t("editorImage.preview.altLabel") }}
            </label>

            <textarea
              id="editor-image-alt"
              v-model="alt"
              rows="3"
              :placeholder="t('editorImage.preview.altPlaceholder')"
              class="w-full resize-y rounded-xl border border-slate-200 bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 dark:border-slate-700 dark:text-slate-100"
            />

            <p class="text-xs text-slate-500 dark:text-slate-400">
              {{ t("editorImage.preview.altHint") }}
            </p>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div
        class="flex items-center justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-700"
      >
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          @click="emit('back')"
        >
          {{ t("editorImage.preview.back") }}
        </button>

        <button
          type="button"
          class="cursor-pointer rounded-lg bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          @click="confirmPhoto"
        >
          {{ t("editorImage.preview.confirm") }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Photo } from "#shared/types/unsplash";
import { getAttributionUrl } from "#shared/utils/unsplash";

const { t } = useI18n();

const props = defineProps<{
  photo: Photo;
}>();

const emit = defineEmits<{
  back: [];
  confirm: [photo: Photo];
}>();

// Local State
const alt = ref(props.photo.alt);
const naturalWidth = ref(props.photo.width);
const naturalHeight = ref(props.photo.height);

const isUnsplash = computed(() => {
  return (
    Boolean(props.photo.photographer) ||
    props.photo.sourceUrl.includes("unsplash.com") ||
    props.photo.url.includes("images.unsplash.com")
  );
});

const dimensionsText = computed(() => {
  if (!naturalWidth.value || !naturalHeight.value) {
    return "—";
  }

  return `${naturalWidth.value} × ${naturalHeight.value} px`;
});

function handleImageLoad(event: Event) {
  if (naturalWidth.value && naturalHeight.value) {
    return;
  }

  const image = event.target as HTMLImageElement;

  if (image.naturalWidth && image.naturalHeight) {
    naturalWidth.value = image.naturalWidth;
    naturalHeight.value = image.naturalHeight;
  }
}

// Sync Photo
watch(
  () => props.photo,
  (photo) => {
    alt.value = photo.alt;
    naturalWidth.value = photo.width;
    naturalHeight.value = photo.height;
  },
);

// Confirm Photo
function confirmPhoto() {
  emit("confirm", {
    ...props.photo,
    width: naturalWidth.value,
    height: naturalHeight.value,
    alt: alt.value.trim(),
  });
}
</script>
