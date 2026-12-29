<template>
  <button
    type="button"
    :title="fullUsageLabel"
    :aria-label="fullUsageLabel"
    class="shrink-0 cursor-pointer whitespace-nowrap text-xs font-medium tabular-nums text-slate-500 underline decoration-dotted underline-offset-4 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
    @click="openUsage"
  >
    {{ formattedCount }} artikel
  </button>

  <AppModal
    v-model="isUsageOpen"
    :title="t('media.usage.modalTitle')"
    size="lg"
  >
    <div class="flex min-h-0 flex-1 flex-col gap-5">
      <!-- Fixed media summary -->
      <div
        class="flex shrink-0 items-center gap-4 border-b border-slate-200 pb-4 dark:border-slate-800"
      >
        <NuxtImg
          :src="media.url"
          :alt="media.alt"
          class="aspect-4/3 w-24 shrink-0 rounded-lg bg-slate-100 object-cover dark:bg-slate-800"
        />

        <div class="min-w-0 space-y-1">
          <p
            class="truncate text-sm font-semibold text-slate-900 dark:text-white"
          >
            {{ t("media.card.sourceLabel") }}
            <NuxtLink
              v-if="media.source === 'unsplash'"
              :to="media.sourceUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="underline decoration-slate-300 underline-offset-4 transition hover:decoration-current dark:decoration-slate-600"
            >
              {{ t("media.source.unsplash") }}
            </NuxtLink>
            <span v-else>{{
              media.filename || t("media.source.uploaded")
            }}</span>
          </p>

          <p class="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {{ fullUsageLabel }}
          </p>
        </div>
      </div>

      <!-- Fixed list header + quick search -->
      <div class="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h3
          class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {{ t("media.usage.articleListTitle") }}
          <span v-if="media.articles?.length" class="ml-1 tabular-nums">
            ({{ numberFormatter.format(filteredArticles.length) }})
          </span>
        </h3>

        <input
          v-if="media.articles?.length"
          v-model="articleSearch"
          type="search"
          placeholder="Cari artikel..."
          aria-label="Cari artikel dalam daftar penggunaan media"
          class="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500 sm:w-56"
        />
      </div>

      <!-- Scrollable article list only (scrollbar hidden) -->
      <div
        v-if="filteredArticles.length"
        class="usage-list-scroll min-h-0 flex-1 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800"
      >
        <NuxtLink
          v-for="article in filteredArticles"
          :key="article.id"
          :to="`/posts/${article.id}`"
          class="group flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/3"
          @click="isUsageOpen = false"
        >
          <span
            class="min-w-0 truncate text-sm font-medium text-slate-800 transition-colors group-hover:text-primary dark:text-slate-200 dark:group-hover:text-white"
          >
            {{ getArticleTitle(article) }}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-4 shrink-0 text-slate-400 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-slate-500"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </NuxtLink>
      </div>

      <DataEmpty
        v-else-if="articleSearch.trim()"
        title="Artikel tidak ditemukan"
        description="Coba kata kunci pencarian lain."
      />

      <DataEmpty
        v-else
        :title="t('media.usage.emptyTitle')"
        :description="t('media.usage.emptyDescription')"
      />
    </div>
  </AppModal>
</template>

<script lang="ts" setup>
import type { MediaArticle, MediaData } from "#shared/types/media";

const { t, locale } = useI18n();

const props = defineProps<{
  media: MediaData;
}>();

const isUsageOpen = ref(false);
const articleSearch = ref("");

const numberFormatter = new Intl.NumberFormat("id-ID");

const formattedCount = computed(() =>
  numberFormatter.format(props.media.postCount),
);

const fullUsageLabel = computed(() =>
  t(
    "media.usage.usedIn",
    { count: props.media.postCount },
    props.media.postCount,
  ),
);

function openUsage() {
  articleSearch.value = "";
  isUsageOpen.value = true;
}

function getArticleTitle(article: MediaArticle) {
  const currentLocale = locale.value === "en" ? "en" : "id";

  return (
    article.titles?.[currentLocale] ||
    article.title ||
    t("media.usage.untitledArticle")
  );
}

const filteredArticles = computed(() => {
  const list = props.media.articles ?? [];
  const query = articleSearch.value.trim().toLowerCase();

  if (!query) return list;

  return list.filter((article) =>
    getArticleTitle(article).toLowerCase().includes(query),
  );
});
</script>

<style scoped>
.usage-list-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.usage-list-scroll::-webkit-scrollbar {
  display: none;
}
</style>
