<template>
  <AppModal
    v-model="model"
    :title="
      selectedPhoto
        ? t('editorImage.title.preview')
        : t('editorImage.title.select')
    "
    :description="
      selectedPhoto
        ? t('editorImage.description.preview')
        : t('editorImage.description.select')
    "
    size="full"
    flush
  >
    <!-- Image Preview -->
    <MediaImagePreview
      v-if="selectedPhoto"
      :photo="selectedPhoto"
      @back="closePreview"
      @confirm="confirmPhoto"
    />

    <!-- Media Picker View -->
    <template v-else>
      <!-- Top Controls -->
      <div
        class="shrink-0 space-y-3 border-b border-slate-200 px-6 py-4 dark:border-slate-700"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <!-- Source Tabs -->
          <div
            class="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          >
            <button
              v-for="tab in sourceTabs"
              :key="tab.value"
              type="button"
              :aria-pressed="activeSource === tab.value"
              class="cursor-pointer rounded-md px-3 py-1.5 text-sm transition-colors"
              :class="
                activeSource === tab.value
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              "
              @click="switchSource(tab.value)"
            >
              {{ tab.label }}
              <span v-if="tab.count !== null" class="ml-1 text-xs opacity-75">
                ({{ tab.count }})
              </span>
            </button>
          </div>

          <!-- Uploaded Actions -->
          <div
            v-if="activeSource === 'uploaded'"
            class="flex items-center gap-2"
          >
            <button
              type="button"
              :disabled="uploadedLoading"
              class="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              @click="loadUploadedMedia(true)"
            >
              {{
                uploadedLoading
                  ? t("media.actions.loading")
                  : t("editorImage.uploaded.reload")
              }}
            </button>

            <MediaUpload
              @uploaded="handleMediaUploaded"
              @error="showUploadNotification('error', $event)"
              @warning="showUploadNotification('warning', $event)"
            />
          </div>
        </div>

        <!-- Upload Notification -->
        <AppNotification
          v-if="uploadNotification && activeSource === 'uploaded'"
          :variant="uploadNotification.variant"
          dismissible
          @close="uploadNotification = null"
        >
          {{ uploadNotification.message }}
        </AppNotification>

        <!-- Search Input -->
        <div v-if="activeSource === 'uploaded'">
          <input
            v-model="uploadedQuery"
            type="search"
            :placeholder="t('editorImage.search.uploadedPlaceholder')"
            class="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 dark:border-slate-700 dark:text-slate-100"
          />
        </div>

        <form
          v-else
          class="flex items-center gap-2"
          @submit.prevent="handleSearch"
        >
          <input
            v-model="query"
            type="search"
            :placeholder="t('editorImage.search.unsplashPlaceholder')"
            class="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 dark:border-slate-700 dark:text-slate-100"
          />

          <button
            type="submit"
            :disabled="!query.trim() || loading"
            class="shrink-0 cursor-pointer rounded-lg bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {{
              loading
                ? t("editorImage.search.searching")
                : t("editorImage.search.submit")
            }}
          </button>
        </form>
      </div>

      <!-- Uploaded Media Tab Content -->
      <template v-if="activeSource === 'uploaded'">
        <!-- Loading -->
        <div
          v-if="uploadedLoading && !uploadedMedia.length"
          class="min-h-0 overflow-y-auto p-4 sm:p-6"
          role="status"
        >
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AppSkeletonImage v-for="index in 6" :key="index" />
          </div>
        </div>

        <!-- Error -->
        <div
          v-else-if="uploadedError"
          class="flex min-h-40 flex-col items-center justify-center gap-4 px-6 py-12"
          role="alert"
        >
          <p class="text-center text-sm text-red-600 dark:text-red-400">
            {{ uploadedError }}
          </p>

          <button
            type="button"
            :disabled="uploadedLoading"
            class="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            @click="loadUploadedMedia(true)"
          >
            {{ t("editorImage.uploaded.reload") }}
          </button>
        </div>

        <!-- Search Empty -->
        <div
          v-else-if="!filteredUploadedMedia.length && uploadedQuery.trim()"
          class="min-h-0 overflow-y-auto p-4 sm:p-6"
        >
          <DataEmpty
            :title="t('editorImage.uploaded.searchEmptyTitle')"
            :description="
              t('editorImage.uploaded.searchEmptyDescription', {
                query: uploadedQuery.trim(),
              })
            "
          >
            <template #action>
              <AppButtonSecondary @click="uploadedQuery = ''">
                {{ t("editorImage.uploaded.resetSearch") }}
              </AppButtonSecondary>
            </template>
          </DataEmpty>
        </div>

        <!-- Empty -->
        <div
          v-else-if="!filteredUploadedMedia.length"
          class="min-h-0 overflow-y-auto p-4 sm:p-6"
        >
          <DataEmpty
            :title="t('editorImage.uploaded.emptyTitle')"
            :description="t('editorImage.uploaded.emptyDescription')"
          >
            <template #action>
              <MediaUpload
                @uploaded="handleMediaUploaded"
                @error="showUploadNotification('error', $event)"
                @warning="showUploadNotification('warning', $event)"
              />
            </template>
          </DataEmpty>
        </div>

        <!-- Uploaded Grid -->
        <div v-else class="min-h-0 overflow-y-auto p-4 sm:p-6">
          <div class="mb-4 text-xs text-slate-500 dark:text-slate-400">
            {{
              t("editorImage.uploaded.count", {
                count: filteredUploadedMedia.length,
              })
            }}
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div
              v-for="item in filteredUploadedMedia"
              :key="item.id"
              class="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-400 dark:border-slate-700 dark:bg-[#111519] dark:hover:border-slate-500"
            >
              <button
                type="button"
                :aria-label="
                  t('editorImage.search.previewAria', {
                    alt: item.filename || item.alt,
                  })
                "
                class="block aspect-4/3 w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-slate-800"
                @click="selectPhoto(mapUploadedMedia(item))"
              >
                <img
                  :src="item.url"
                  :alt="item.alt"
                  class="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </button>

              <div class="space-y-1 px-4 py-3">
                <p
                  class="truncate text-xs font-medium text-slate-700 dark:text-slate-200"
                  :title="item.filename || item.alt"
                >
                  {{ item.filename || item.alt }}
                </p>

                <p class="text-xs text-slate-500 dark:text-slate-400">
                  {{
                    item.postCount > 0
                      ? t(
                          "editorImage.uploaded.usedIn",
                          { count: item.postCount },
                          item.postCount,
                        )
                      : t("editorImage.uploaded.notUsed")
                  }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- Unsplash Tab Content -->
      <template v-else>
        <!-- Initial View: Previously Used Unsplash Photos -->
        <template v-if="!hasSearched">
          <!-- Loading -->
          <div
            v-if="usedUnsplashLoading && !usedUnsplashMedia.length"
            class="min-h-0 overflow-y-auto p-4 sm:p-6"
            role="status"
            :aria-label="t('editorImage.search.loadingAria')"
          >
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <AppSkeletonImage v-for="index in 6" :key="index" />
            </div>
          </div>

          <!-- Error -->
          <div
            v-else-if="usedUnsplashError"
            class="flex min-h-40 flex-col items-center justify-center gap-4 px-6 py-12"
            role="alert"
          >
            <p class="text-center text-sm text-red-600 dark:text-red-400">
              {{ usedUnsplashError }}
            </p>

            <button
              type="button"
              :disabled="usedUnsplashLoading"
              class="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              @click="loadUsedUnsplashMedia(true)"
            >
              {{ t("editorImage.search.retry") }}
            </button>
          </div>

          <!-- Previously Used Grid -->
          <div
            v-else-if="usedUnsplashMedia.length"
            class="min-h-0 overflow-y-auto p-4 sm:p-6"
          >
            <div class="mb-4 text-xs text-slate-500 dark:text-slate-400">
              {{
                t("editorImage.unsplash.usedCount", {
                  count: usedUnsplashMedia.length,
                })
              }}
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div
                v-for="item in usedUnsplashMedia"
                :key="item.id"
                class="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-400 dark:border-slate-700 dark:bg-[#111519] dark:hover:border-slate-500"
              >
                <button
                  type="button"
                  :aria-label="
                    t('editorImage.search.previewAria', { alt: item.alt })
                  "
                  class="block aspect-4/3 w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-slate-800"
                  @click="selectPhoto(mapUsedUnsplashMedia(item))"
                >
                  <img
                    :src="item.url"
                    :alt="item.alt"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </button>

                <div class="space-y-1 px-4 py-3">
                  <p
                    class="truncate text-xs font-medium text-slate-700 dark:text-slate-200"
                    :title="item.alt"
                  >
                    {{ item.alt }}
                  </p>

                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{
                      t(
                        "editorImage.uploaded.usedIn",
                        { count: item.postCount },
                        item.postCount,
                      )
                    }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Fallback Initial Hint (when no Unsplash photo used yet) -->
          <div
            v-else
            class="flex min-h-40 items-center justify-center px-6 py-12"
          >
            <p class="text-center text-sm text-slate-500 dark:text-slate-400">
              {{ t("editorImage.search.initialHint") }}
            </p>
          </div>
        </template>

        <!-- Initial Loading -->
        <div
          v-else-if="loading && !photos.length"
          class="min-h-0 overflow-y-auto p-4 sm:p-6"
          role="status"
          :aria-label="t('editorImage.search.loadingAria')"
        >
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AppSkeletonImage v-for="index in 12" :key="index" />
          </div>
        </div>

        <!-- Error State -->
        <div
          v-else-if="error && !photos.length"
          class="flex min-h-40 flex-col items-center justify-center gap-4 px-6 py-12"
          role="alert"
        >
          <p class="text-center text-sm text-red-600 dark:text-red-400">
            {{ error }}
          </p>

          <button
            type="button"
            :disabled="!query.trim() || loading"
            class="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            @click="handleSearch"
          >
            {{ t("editorImage.search.retry") }}
          </button>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="isEmpty"
          class="flex min-h-40 items-center justify-center px-6 py-12"
        >
          <p class="text-center text-sm text-slate-500 dark:text-slate-400">
            {{ t("editorImage.search.emptyUnsplash") }}
          </p>
        </div>

        <!-- Search Results -->
        <div
          v-else
          class="min-h-0 overflow-y-auto p-4 sm:p-6"
          :aria-busy="loading"
        >
          <!-- Result Information -->
          <div class="mb-4 text-xs text-slate-500 dark:text-slate-400">
            {{
              t("editorImage.search.resultsCount", {
                count: formattedTotal,
              })
            }}
          </div>

          <!-- Photo Grid -->
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div
              v-for="photo in photos"
              :key="photo.id"
              class="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-400 dark:border-slate-700 dark:bg-[#111519] dark:hover:border-slate-500"
            >
              <!-- Image -->
              <button
                type="button"
                :aria-label="
                  t('editorImage.search.previewAria', { alt: photo.alt })
                "
                class="block aspect-4/3 w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-slate-800"
                @click="selectPhoto(photo)"
              >
                <img
                  :src="photo.thumbnail"
                  :alt="photo.alt"
                  class="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </button>

              <!-- Photographer -->
              <div class="px-5 py-5">
                <p class="truncate text-xs text-slate-600 dark:text-slate-400">
                  {{ t("editorImage.attribution.photoBy") }}
                  <a
                    :href="getAttributionUrl(photo.photographerUrl)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="hover:underline"
                  >
                    {{ photo.photographer }}
                  </a>
                  {{ t("editorImage.attribution.on") }}
                  <a
                    :href="getAttributionUrl('https://unsplash.com/')"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="hover:underline"
                  >
                    Unsplash
                  </a>
                </p>
              </div>
            </div>
          </div>

          <!-- Pagination Error -->
          <div
            v-if="error"
            class="mt-6 text-center text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            {{ error }}
          </div>

          <!-- Load More -->
          <div v-if="hasMore" class="flex justify-center pt-6">
            <button
              type="button"
              :disabled="loading"
              class="cursor-pointer rounded-lg border border-slate-200 px-6 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              @click="loadMore"
            >
              {{
                loading
                  ? t("editorImage.search.loadingMore")
                  : error
                    ? t("editorImage.search.retry")
                    : t("editorImage.search.loadMore")
              }}
            </button>
          </div>
        </div>
      </template>
    </template>

    <!-- Footer -->
    <template #footer>
      <p
        v-if="activeSource === 'unsplash'"
        class="text-xs text-slate-500 dark:text-slate-400"
      >
        {{ t("editorImage.attribution.footerPrefix") }}
        <a
          :href="getAttributionUrl('https://unsplash.com/')"
          target="_blank"
          rel="noopener noreferrer"
          class="hover:underline"
        >
          Unsplash
        </a>
        {{ t("editorImage.attribution.footerSuffix") }}
      </p>

      <p v-else class="text-xs text-slate-500 dark:text-slate-400">
        {{ t("editorImage.attribution.uploadedFooter") }}
      </p>
    </template>
  </AppModal>
</template>

<script lang="ts" setup>
import type { MediaData, MediaSource } from "#shared/types/media";
import type { Photo, UnsplashPhoto } from "#shared/types/unsplash";
import { getAttributionUrl } from "#shared/utils/unsplash";

const { t, locale } = useI18n();

const model = defineModel<boolean>();

const emit = defineEmits<{
  select: [photo: Photo];
}>();

// Source Tabs (default: Uploaded / Media Saya)
const activeSource = ref<MediaSource>("uploaded");

// Unsplash API
const {
  photos: unsplashPhotos,
  loading,
  error,
  isEmpty,
  hasMore,
  total,
  search,
  loadMore,
  reset,
} = useUnsplash();

// Unsplash Local State
const query = ref("");
const hasSearched = ref(false);
const selectedPhoto = ref<Photo | null>(null);

// Previously Used Unsplash Media State
const usedUnsplashMedia = ref<MediaData[]>([]);
const usedUnsplashLoading = ref(false);
const usedUnsplashLoaded = ref(false);
const usedUnsplashError = ref<string | null>(null);

// Uploaded Media State
const uploadedMedia = ref<MediaData[]>([]);
const uploadedLoading = ref(false);
const uploadedLoaded = ref(false);
const uploadedError = ref<string | null>(null);
const uploadedQuery = ref("");
const uploadNotification = ref<{
  variant: "success" | "warning" | "error";
  message: string;
} | null>(null);

const sourceTabs = computed(() => [
  {
    value: "uploaded" as const,
    label: t("editorImage.tabs.uploaded"),
    count: uploadedLoaded.value ? uploadedMedia.value.length : null,
  },
  {
    value: "unsplash" as const,
    label: t("editorImage.tabs.unsplash"),
    count: usedUnsplashLoaded.value ? usedUnsplashMedia.value.length : null,
  },
]);

const formattedTotal = computed(() => {
  return total.value.toLocaleString(locale.value === "en" ? "en-US" : "id-ID");
});

const filteredUploadedMedia = computed(() => {
  const keyword = uploadedQuery.value.trim().toLowerCase();

  if (!keyword) return uploadedMedia.value;

  return uploadedMedia.value.filter((item) => {
    const label = (item.filename || item.alt).toLowerCase();

    return label.includes(keyword);
  });
});

// Map Unsplash Photo
function mapPhoto(photo: UnsplashPhoto): Photo {
  return {
    id: photo.id,

    url: photo.urls.regular,
    thumbnail: photo.urls.small,

    alt: photo.alt_description || photo.description || "Unsplash photo",

    photographer: photo.user.name,
    photographerUrl: photo.user.links.html,

    downloadLocation: photo.links.download_location,
    sourceUrl: photo.links.html,

    width: photo.width,
    height: photo.height,
  };
}

// Map Previously Used Unsplash Media
function mapUsedUnsplashMedia(item: MediaData): Photo {
  return {
    id: item.id,
    url: item.url,
    thumbnail: item.url,
    alt: item.alt || "Unsplash photo",
    photographer: item.photographer || "",
    photographerUrl: item.photographerUrl || "",
    downloadLocation: "",
    sourceUrl: item.sourceUrl,
    width: 0,
    height: 0,
  };
}

// Map Uploaded Media
function mapUploadedMedia(item: MediaData): Photo {
  const fallbackAlt = item.filename
    ? item.filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")
    : item.alt;

  return {
    id: item.id,
    url: item.url,
    thumbnail: item.url,
    alt: fallbackAlt || "Uploaded image",
    photographer: "",
    photographerUrl: "",
    downloadLocation: "",
    sourceUrl: "",
    width: 0,
    height: 0,
  };
}

// Photos
const photos = computed<Photo[]>(() => {
  return unsplashPhotos.value.map(mapPhoto);
});

async function loadUploadedMedia(force = false) {
  if (uploadedLoading.value || (uploadedLoaded.value && !force)) {
    return;
  }

  uploadedLoading.value = true;
  uploadedError.value = null;

  try {
    uploadedMedia.value = await $fetch<MediaData[]>("/api/media/uploads");
    uploadedLoaded.value = true;
  } catch {
    uploadedError.value = t("editorImage.uploaded.loadError");
  } finally {
    uploadedLoading.value = false;
  }
}

async function loadUsedUnsplashMedia(force = false) {
  if (usedUnsplashLoading.value || (usedUnsplashLoaded.value && !force)) {
    return;
  }

  usedUnsplashLoading.value = true;
  usedUnsplashError.value = null;

  try {
    usedUnsplashMedia.value = await $fetch<MediaData[]>("/api/media/unsplash");
    usedUnsplashLoaded.value = true;
  } catch {
    usedUnsplashError.value = t("editorImage.unsplash.loadError");
  } finally {
    usedUnsplashLoading.value = false;
  }
}

function switchSource(source: MediaSource) {
  activeSource.value = source;

  if (source === "uploaded") {
    void loadUploadedMedia();
    return;
  }

  void loadUsedUnsplashMedia();
}

function showUploadNotification(
  variant: "success" | "warning" | "error",
  message: string,
) {
  uploadNotification.value = {
    variant,
    message,
  };
}

async function handleMediaUploaded(totalUploaded: number) {
  showUploadNotification(
    "success",
    t("editorImage.uploaded.uploadedSuccess", { total: totalUploaded }),
  );

  await loadUploadedMedia(true);
}

// Search
async function handleSearch() {
  const keyword = query.value.trim();

  if (!keyword || loading.value) return;

  selectedPhoto.value = null;
  hasSearched.value = true;

  await search(keyword);
}

// Return to previously used Unsplash list when search box is cleared
watch(query, (value) => {
  if (!value.trim() && hasSearched.value) {
    reset();
    hasSearched.value = false;
  }
});

// Select Photo
function selectPhoto(photo: Photo) {
  selectedPhoto.value = photo;
}

// Close Preview
function closePreview() {
  selectedPhoto.value = null;
}

// Confirm Photo
function confirmPhoto(photo: Photo) {
  emit("select", photo);

  model.value = false;
}

// Reset Modal
watch(model, (isOpen) => {
  reset();

  query.value = "";
  uploadedQuery.value = "";
  hasSearched.value = false;
  selectedPhoto.value = null;
  uploadNotification.value = null;

  if (isOpen) {
    void loadUploadedMedia();
    void loadUsedUnsplashMedia();
  }
});
</script>
