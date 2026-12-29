<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <AppTitlePage
        :eyebrow="$t('categories.path')"
        :title="$t('categories.title')"
        :description="$t('categories.description')"
      />

      <div class="flex items-center justify-center gap-x-5">
        <AppCountTip v-if="refreshing || status === 'pending'">{{ $t('common.loading') }}</AppCountTip>

        <button class="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700" @click="manager?.open()">
          {{ $t("management.add") }}
        </button>
        <AppButtonLinkPrimary to="/posts/new">
          <template #icon>
            <SvgIconPlus class="w-5" />
          </template>
          {{ $t('posts.write') }}
        </AppButtonLinkPrimary>
      </div>
    </header>
    <CategoryManager ref="manager" @saved="reload" />

    <section class="mt-8" :aria-label="$t('categories.list')">
      <!-- Compact summary strip -->
      <div
        v-if="status !== 'pending' && !error && categoryCount > 0"
        class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400"
      >
        <span>
          {{ $t('categories.total') }}
          <strong
            class="font-semibold tabular-nums text-slate-800 dark:text-slate-200"
          >
            {{ formatCount(categoryCount) }}
          </strong>
          {{ $t('categories.item', categoryCount) }}
        </span>
        <span aria-hidden="true">·</span>
        <span v-if="topCategory">
          {{ $t('categories.top') }}
          <strong class="font-semibold text-slate-800 dark:text-slate-200">
            {{ topCategory.name }}
          </strong>
          <span class="tabular-nums"
            >({{ formatCount(topCategory.postCount) }})</span
          >
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {{ $t('categories.single') }}
          <strong
            class="font-semibold tabular-nums text-slate-800 dark:text-slate-200"
          >
            {{ formatCount(singleArticleCount) }}
          </strong>
        </span>
      </div>

      <!-- Toolbar: filter pills + sort + layout toggle -->
      <div v-if="data" class="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div class="relative min-w-0 flex-1">
          <DataFilter
            v-model="activeFilter"
            :options="filterOptions"
            :label="$t('categories.filter')"
            scrollable
            class="pr-8"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-white to-transparent dark:from-[#111519]"
          />
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <label
            class="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            <span>{{ $t('categories.sort') }}</span>
            <select
              v-model="sortBy"
              :aria-label="$t('categories.sortList')"
              class="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-slate-400 dark:border-slate-700 dark:bg-[#111519] dark:text-slate-200 dark:hover:border-slate-600"
            >
              <option value="count">{{ $t('categories.most') }}</option>
              <option value="name">A–Z</option>
            </select>
          </label>

          <!-- Layout view toggle: Tabel / Chip -->
          <div
            role="group"
            :aria-label="$t('categories.view')"
            class="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#111519]"
          >
            <button
              type="button"
              :title="$t('categories.table')"
              :aria-label="$t('categories.table')"
              :aria-pressed="viewMode === 'table'"
              class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors"
              :class="
                viewMode === 'table'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              "
              @click="viewMode = 'table'"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="size-4"
                aria-hidden="true"
              >
                <line x1="8" x2="21" y1="6" y2="6" />
                <line x1="8" x2="21" y1="12" y2="12" />
                <line x1="8" x2="21" y1="18" y2="18" />
                <line x1="3" x2="3.01" y1="6" y2="6" />
                <line x1="3" x2="3.01" y1="12" y2="12" />
                <line x1="3" x2="3.01" y1="18" y2="18" />
              </svg>
            </button>

            <button
              type="button"
              :title="$t('categories.chips')"
              :aria-label="$t('categories.chips')"
              :aria-pressed="viewMode === 'chips'"
              class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors"
              :class="
                viewMode === 'chips'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              "
              @click="viewMode = 'chips'"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="size-4"
                aria-hidden="true"
              >
                <rect width="7" height="7" x="3" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="14" rx="1" />
                <rect width="7" height="7" x="3" y="14" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <AppLoadNotice v-if="stale" class="mt-4" :message="$t('categories.error')" stale :busy="refreshing" @retry="refresh" />
      <!-- Loading skeleton -->
      <div
        v-if="status === 'pending'"
        :aria-label="$t('categories.loading')"
        class="divide-y divide-slate-200 dark:divide-slate-800"
      >
        <div
          v-for="i in 10"
          :key="i"
          class="flex items-center justify-between gap-4 py-3.5"
        >
          <div
            class="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
          />
          <div
            class="hidden h-2 w-48 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800 sm:block"
          />
          <div
            class="h-4 w-14 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
          />
        </div>
      </div>

      <AppLoadNotice v-else-if="!data" class="mt-4" :message="$t('categories.error')" @retry="refresh" />
      <!-- Option A: Flat table layout -->
      <div
        v-else-if="categories.length > 0 && viewMode === 'table'"
        class="min-w-0"
      >
        <div
          class="hidden border-b border-slate-200 py-3 text-xs font-semibold tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:grid sm:grid-cols-[minmax(0,1.2fr)_minmax(8rem,1fr)_7.5rem] sm:items-center sm:gap-4"
        >
          <span>{{ $t('categories.title') }}</span>
          <span>{{ $t('categories.distribution') }}</span>
          <span class="text-right">{{ $t('categories.count') }}</span>
        </div>

        <div class="divide-y divide-slate-200 dark:divide-slate-800/80">
          <div
            v-for="category in categories"
            :key="category.id"
            class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/2 sm:grid-cols-[minmax(0,1.2fr)_minmax(8rem,1fr)_7.5rem] sm:gap-4"
          >
            <div class="min-w-0">
              <p
                class="truncate text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                {{ category.name }}
                <small v-if="!category.is_active">· {{ $t("management.inactive") }}</small>
              </p>
              <div class="flex items-center gap-2 text-xs">
                <button class="shrink-0 underline" @click="manager?.open(category)">{{ $t("management.manage") }}</button>
                <span class="truncate text-slate-500 dark:text-slate-400">{{ category.slug }}</span>
              </div>
            </div>

            <div class="hidden items-center sm:flex" aria-hidden="true">
              <div
                class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <div
                  class="h-full rounded-full bg-slate-400 transition-all dark:bg-slate-500"
                  :style="{ width: `${getBarWidth(category.postCount)}%` }"
                />
              </div>
            </div>

            <div class="text-right tabular-nums">
              <span
                class="text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                {{ formatCount(category.postCount) }}
              </span>
              <span class="ml-1 text-xs text-slate-500 dark:text-slate-400">
                {{ $t('posts.item', category.postCount) }}
              </span>
            </div>
          </div>
        </div>


      </div>

      <!-- Option B: Upgraded pill cloud layout -->
      <div
        v-else-if="categories.length > 0 && viewMode === 'chips'"
        class="flex flex-wrap gap-2 pt-2"
      >
        <button
          @click="manager?.open(category)"
          v-for="category in categories"
          :key="category.id"
          class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors"
          :class="
            category.postCount >= 10
              ? 'border-slate-300 bg-slate-100 font-medium text-slate-900 dark:border-slate-600 dark:bg-slate-800/90 dark:text-white'
              : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#151a20] dark:text-slate-300'
          "
        >
          <span>{{ category.name }} <small v-if="!category.is_active">· {{ $t("management.inactive") }}</small></span>
          <span
            class="border-l pl-2 tabular-nums"
            :class="
              category.postCount >= 10
                ? 'border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300'
                : 'border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400'
            "
          >
            {{ formatCount(category.postCount) }}
          </span>
        </button>
      </div>

      <!-- Contextual empty state -->
      <DataEmpty
        v-else-if="searchQuery.trim()"
        :title="$t('categories.missing')"
        :description="$t('categories.noMatches', { query: searchQuery.trim() })"
      >
        <template #action>
          <AppButtonSecondary @click="clearSearch">
            {{ $t('common.reset') }}
          </AppButtonSecondary>
        </template>
      </DataEmpty>

      <!-- Filter empty state -->
      <DataEmpty
        v-else-if="activeFilter !== 'all'"
        :title="$t('categories.emptyFilter')"
        :description="$t('categories.filterHint')"
      />

      <!-- Default empty state -->
      <DataEmpty
        v-else
        :title="$t('categories.empty')"
        :description="$t('categories.emptyHint')"
      />
      <DataPagination
        v-if="data && data.matched > 0"
        class="pt-3"
        v-model:page="currentPage"
        v-model:page-size="pageSize"
        :total="data.matched"
        :page-size-options="[25, 50, 100]"
        :item-label="$t('categories.item', data.matched)"
      />
    </section>
  </div>
</template>

<script lang="ts" setup>
import { useListLocation } from "~/composables/useListLocation";
import AppLoadNotice from "~/components/app/load-notice.vue";
import { useStudioList } from "~/composables/useStudioList";
import type { StudioCategoryPage } from "#shared/types/studio-summary";

import CategoryManager from "~/components/management/CategoryManager.vue";
const manager = ref<InstanceType<typeof CategoryManager>>();

type CategoryFilterValue = "all" | "popular" | "medium" | "rare" | "unused" | "inactive";
type CategorySortValue = "count" | "name";
type CategoryViewMode = "table" | "chips";

definePageMeta({
  layout: "default",
});

const { searchQuery, clearSearch } = useDataSearch();

const activeFilter = ref<CategoryFilterValue>("all");
const sortBy = ref<CategorySortValue>("count");
const viewMode = ref<CategoryViewMode>("table");
const currentPage = ref(1);
const pageSize = ref(25);
const search = useListLocation({ filter: activeFilter, page: currentPage, size: pageSize, sort: sortBy, view: viewMode },
  { filter: ["all", "popular", "medium", "rare", "inactive", "unused"], size: ["25", "50", "100"], sort: ["count", "name"], view: ["table", "chips"] }, searchQuery, true);

const { t, n: formatCount } = useI18n();
const params = computed(() => ({
  page: currentPage.value, limit: pageSize.value, filter: activeFilter.value,
  sort: sortBy.value, search: search.value,
}));
const { data, status, error, refresh, reload, stale, refreshing } =
  useStudioList<StudioCategoryPage>("categories", params);
const categories = computed(() => data.value?.items ?? []);
const categoryCount = computed(() => data.value?.total ?? 0);
const topCategory = computed(() => data.value?.top);
const singleArticleCount = computed(() => data.value?.single ?? 0);
const filterOptions = computed(() =>
  (["all", "popular", "medium", "rare", "inactive", "unused"] as const).map(value => {
    const label = value === "all" ? t("common.all") : t((value === "inactive" || value === "unused" ? "management." : "categories.") + value);
    const count = data.value?.[value === "all" ? "total" : value];
    return { value, label: count == null ? label : label + " (" + formatCount(count) + ")" };
  }),
);
function getBarWidth(count: number) {
  return !count ? 0 : Math.max(2, Math.round((count / (data.value?.maximum || 1)) * 100));
}

const totalPages = computed(() => Math.max(1, Math.ceil((data.value?.matched ?? 0) / pageSize.value)));
watch([data, totalPages], ([result, lastPage]) => {
  if (!result) return;
  currentPage.value = Math.min(Math.max(currentPage.value, 1), lastPage);
}, { immediate: true });
</script>
