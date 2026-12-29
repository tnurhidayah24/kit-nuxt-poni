<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <AppTitlePage
        :eyebrow="t('media.eyebrow')"
        :title="t('media.title')"
        :description="t('media.description')"
      >
        <template #notification>
          <AppNotification
            v-if="notification"
            id="notification"
            :variant="notification.variant"
            dismissible
            class="block"
            @close="clearNotification"
          >
            {{ notification.message }}
          </AppNotification>
        </template>
      </AppTitlePage>

      <div class="flex items-center justify-center gap-x-5">
        <MediaUpload
          @uploaded="handleMediaUploaded"
          @error="notifyError"
          @warning="notifyWarning"
        />
      </div>
    </header>

    <section class="mt-8 space-y-4" aria-label="Daftar Media">
      <!-- Media toolbar -->
      <MediaAction
        v-model="activeTab"
        :unsplash-count="unsplashCount"
        :uploaded-count="uploadedCount"
        :loading="activePending"
        @refresh="refreshMedia"
      />

      <!-- Compact upload hint when on uploaded tab -->
      <p
        v-if="activeTab === 'uploaded'"
        class="text-xs text-slate-500 dark:text-slate-400"
      >
        {{ t("media.info.prefix") }}
        <code class="font-mono font-medium text-slate-700 dark:text-slate-300"
          >public/uploads/</code
        >.
        {{
          t("media.info.detail", {
            size: MAX_FILE_SIZE / (1024 * 1024),
          })
        }}
      </p>

      <!-- Main split layout: dense grid + right-side preview inspector -->
      <div
        class="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]"
      >
        <!-- Left column: Grid + states + pagination -->
        <div class="min-w-0 space-y-4">
          <!-- Loading skeleton grid -->
          <div
            v-if="activePending"
            aria-label="Memuat daftar media..."
            class="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
          >
            <div
              v-for="i in 24"
              :key="i"
              class="aspect-4/3 animate-pulse rounded-lg border border-slate-200 bg-slate-200/70 dark:border-slate-800 dark:bg-slate-800/70"
            />
          </div>

          <!-- Error state -->
          <DataEmpty
            v-else-if="activeError"
            :title="t('media.error.title')"
            :description="
              activeTab === 'unsplash'
                ? t('media.error.descriptionUnsplash')
                : t('media.error.descriptionUploaded')
            "
          >
            <template #action>
              <AppButtonSecondary @click="refreshMedia">
                {{ t("media.error.reload") }}
              </AppButtonSecondary>
            </template>
          </DataEmpty>

          <!-- Compact thumbnail grid -->
          <div
            v-else-if="searchedMedia.length > 0"
            class="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
          >
            <MediaCardImage
              :items="paginatedMedia"
              :selected-id="selectedMediaItem?.id ?? null"
              @select="selectMedia"
            />
          </div>

          <!-- Search empty state -->
          <DataEmpty
            v-else-if="searchQuery.trim()"
            :title="t('media.searchEmpty.title')"
            :description="
              t('media.searchEmpty.description', { query: searchQuery.trim() })
            "
          >
            <template #action>
              <AppButtonSecondary @click="clearSearch">
                {{ t("media.searchEmpty.reset") }}
              </AppButtonSecondary>
            </template>
          </DataEmpty>

          <!-- Default empty state -->
          <DataEmpty
            v-else
            :title="t('media.empty.title')"
            :description="
              activeTab === 'unsplash'
                ? t('media.empty.unsplash')
                : t('media.empty.uploaded')
            "
          />

          <!-- Pagination -->
          <div
            v-if="searchedMedia.length > 0 && !(activePending || activeError)"
            class="pt-2"
          >
            <DataPagination
              v-model:page="page"
              v-model:page-size="pageSize"
              :total="searchedMedia.length"
              :page-size-options="[12, 24, 36, 48, 72]"
              :item-label="t('media.itemLabel')"
            />
          </div>
        </div>

        <!-- Right column: Sticky preview & metadata inspector -->
        <MediaInspector
          v-if="!(activePending || activeError)"
          :media="selectedMediaItem"
          @copied="notifySuccess(t('media.copySuccess'))"
          @deleted="handleMediaDeleted"
          @error="notifyError"
        />
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import type { MediaArticle, MediaData, MediaSource } from "#shared/types/media";

import { MAX_FILE_SIZE } from "#shared/constants/media";

definePageMeta({
  layout: "default",
});

const { t, locale } = useI18n();

// Data search
const { searchQuery, clearSearch } = useDataSearch();

// Notification
const {
  notification,
  clearNotification,
  notifySuccess,
  notifyError,
  notifyWarning,
} = useNotification();

// Active tab
const activeTab = ref<MediaSource>("unsplash");

// Pagination state (higher density default)
const page = ref(1);
const pageSize = ref(24);

// Selected media for right-side inspector
const selectedMediaId = ref<string | null>(null);

// Unsplash media (from articles in DB)
const {
  data: unsplashMedia,
  pending: unsplashPending,
  error: unsplashError,
  refresh: refreshUnsplash,
} = useLazyFetch<MediaData[]>("/api/media/unsplash", {
  default: () => [],
});

// Uploaded media (from public/uploads/)
const {
  data: uploadedMedia,
  pending: uploadedPending,
  error: uploadedError,
  refresh: refreshUploaded,
} = useLazyFetch<MediaData[]>("/api/media/uploads", {
  default: () => [],
});

// Active state per tab
const activePending = computed(() =>
  activeTab.value === "unsplash"
    ? unsplashPending.value
    : uploadedPending.value,
);

const activeError = computed(() =>
  activeTab.value === "unsplash" ? unsplashError.value : uploadedError.value,
);

// Dynamic counts
const unsplashCount = computed(() => unsplashMedia.value?.length ?? 0);

const uploadedCount = computed(() => uploadedMedia.value?.length ?? 0);

// Selected media list
const selectedMedia = computed(() => {
  return activeTab.value === "unsplash"
    ? (unsplashMedia.value ?? [])
    : (uploadedMedia.value ?? []);
});

function getLocalizedArticleTitle(article: MediaArticle): string {
  const currentLocale = locale.value === "en" ? "en" : "id";

  return article.titles?.[currentLocale] || article.title || "";
}

// Search media
const searchedMedia = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  if (!query) return selectedMedia.value;

  return selectedMedia.value.filter((media) => {
    const matchesLocalizedArticles = media.articles?.some((article) =>
      getLocalizedArticleTitle(article).toLowerCase().includes(query),
    );

    if (media.source === "unsplash") {
      return (
        matchesLocalizedArticles ||
        media.alt.toLowerCase().includes(query) ||
        (!media.articles?.length &&
          media.articleTitles?.some((title) =>
            title.toLowerCase().includes(query),
          ))
      );
    }

    const filename = media.filename || media.alt;

    return filename.toLowerCase().includes(query) || matchesLocalizedArticles;
  });
});

// Paginated media
const paginatedMedia = computed(() => {
  const start = (page.value - 1) * pageSize.value;

  return searchedMedia.value.slice(start, start + pageSize.value);
});

// Active media item shown in right inspector
const selectedMediaItem = computed<MediaData | null>(() => {
  if (!paginatedMedia.value.length) return null;

  return (
    paginatedMedia.value.find((item) => item.id === selectedMediaId.value) ??
    paginatedMedia.value[0] ??
    null
  );
});

function selectMedia(media: MediaData) {
  selectedMediaId.value = media.id;
}

// Keep selectedMediaId synced with visible page
watch(
  paginatedMedia,
  (items) => {
    if (!items.length) {
      selectedMediaId.value = null;
      return;
    }

    if (!items.some((item) => item.id === selectedMediaId.value)) {
      selectedMediaId.value = items[0]?.id ?? null;
    }
  },
  { immediate: true },
);

// Reset pagination on search or page size change
watch([searchQuery, pageSize], () => {
  page.value = 1;
});

// Reset search on tab change
watch(activeTab, () => {
  clearSearch();
  page.value = 1;
  selectedMediaId.value = null;
});

// Keep current page valid after data changes
watch(
  () => searchedMedia.value.length,
  (total) => {
    const lastPage = Math.max(1, Math.ceil(total / pageSize.value));

    page.value = Math.min(page.value, lastPage);
  },
);

// Refresh active media
async function refreshMedia() {
  if (activeTab.value === "unsplash") {
    await refreshUnsplash();
    return;
  }

  await refreshUploaded();
}

// Upload success
async function handleMediaUploaded(total: number) {
  activeTab.value = "uploaded";

  clearSearch();
  page.value = 1;

  notifySuccess(t("media.notifications.uploaded", { total }));

  await refreshUploaded();
}

// Delete success
async function handleMediaDeleted(filename: string) {
  notifySuccess(t("media.notifications.deleted", { filename }));

  await refreshUploaded();
}
</script>
