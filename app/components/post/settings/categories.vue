<template>
  <div class="min-w-0 space-y-3">
    <!-- Add Category -->
    <div class="flex gap-2">
      <input
        v-model="newCategory"
        type="text"
        maxlength="80"
        :aria-label="$t('editor.addCategory')"
        :placeholder="$t('editor.addHint')"
        class="block min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-primary outline-none transition placeholder:text-slate-400 focus:border-slate-400 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500"
        @keydown.enter.prevent="addCategory"
      />

      <button
        type="button"
        :disabled="!canAddCategory"
        class="shrink-0 cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-primary transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        @click="addCategory"
      >
        {{ $t('editor.add') }}
      </button>
    </div>

    <!-- Search Categories -->
    <div class="relative">
      <SvgIconSearch
        class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-slate-400"
      />

      <input
        v-model="search"
        type="search"
        :aria-label="$t('nav.searchCategories')"
        :placeholder="$t('categories.search')"
        class="block w-full rounded-lg border border-slate-200 bg-transparent py-2 pl-9 pr-3 text-sm text-primary outline-none transition placeholder:text-slate-400 focus:border-slate-400 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500"
      />
    </div>

    <!-- List Header -->
    <div
      class="flex items-center justify-between px-1 text-xs text-slate-400 dark:text-slate-500"
    >
      <span>{{ $t('editor.category') }}</span>
      <span>{{ $t('posts.title') }}</span>
    </div>

    <AppLoadNotice v-if="categoriesError" class="my-3" :message="$t('categories.error')"
        :stale="categoriesStale" :busy="categoriesRefreshing" @retry="retryCategories" />
    <!-- Category List -->
    <div
      class="max-h-60 space-y-1 overflow-y-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
    >
      <p
        v-if="pending && !categories.length"
        class="py-4 text-center text-xs text-slate-500 dark:text-slate-400"
      >
        {{ $t('editor.loading') }}
      </p>

      <label
        v-for="category in filteredCategories"
        v-else
        :key="category.name"
        class="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-1 py-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
      >
        <div class="flex min-w-0 items-center gap-3">
          <input
            v-model="selectedCategories"
            type="checkbox"
            :value="category.name"
            class="h-4 w-4 shrink-0 cursor-pointer rounded accent-slate-600 dark:accent-slate-300"
          />

          <span
            class="wrap-break-word text-sm text-primary dark:text-slate-200"
          >
            {{ category.name }}
          </span>
        </div>

        <span
          class="shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400"
        >
          {{ category.postCount ?? "—" }}
        </span>
      </label>

      <!-- Empty State -->
      <p
        v-if="!pending && !categoriesError && !filteredCategories.length"
        class="py-4 text-center text-sm text-slate-500 dark:text-slate-400"
      >
        {{ $t('categories.missing') }}
      </p>
    </div>

    <!-- Selected Count -->
    <div class="border-t border-slate-200 pt-3 dark:border-slate-800">
      <p class="text-xs text-slate-500 dark:text-slate-400">
        {{ $t('editor.selected', selectedCategories.length) }}
      </p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import AppLoadNotice from "~/components/app/load-notice.vue";
import { useStudioList } from "~/composables/useStudioList";
import type { CategoryListData } from "#shared/types/category";

const selectedCategories = defineModel<string[]>({
  required: true,
});

const search = ref("");
const newCategory = ref("");

const { data: fetchedCategories, pending, error: categoriesError, stale: categoriesStale, refreshing: categoriesRefreshing, refresh: retryCategories } = useStudioList<CategoryListData[]>("categories");

const categories = computed(() => {
  const options = (fetchedCategories.value ?? []).map((category) => ({
    name: category.name,
    postCount: category.postCount as number | null,
  }));

  const known = new Set(options.map(item => item.name));
  const selected = new Set(selectedCategories.value);
  for (const name of selected) {
    if (!known.has(name)) {
      options.push({
        name,
        postCount: null,
      });
    }
  }

  return options.sort((a, b) => {
    const aSelected = selected.has(a.name);
    const bSelected = selected.has(b.name);
    if (aSelected !== bSelected) return aSelected ? -1 : 1;
    return a.name.localeCompare(b.name, "id");
  });
});

const duplicateCategory = computed(() => {
  const trimmed = newCategory.value.trim().toLowerCase();
  if (!trimmed) return null;

  return (
    categories.value.find(
      (category) => category.name.toLowerCase() === trimmed,
    ) ?? null
  );
});

const filteredCategories = computed(() => {
  const keyword = search.value.trim().toLowerCase();

  if (keyword) {
    return categories.value.filter((category) =>
      category.name.toLowerCase().includes(keyword),
    );
  }

  if (duplicateCategory.value) {
    return [duplicateCategory.value];
  }

  return categories.value;
});

const canAddCategory = computed(() => {
  const trimmed = newCategory.value.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= 80 &&
    !duplicateCategory.value &&
    selectedCategories.value.length < 30
  );
});

function addCategory() {
  if (!canAddCategory.value) return;

  const trimmed = newCategory.value.trim();
  selectedCategories.value = [...selectedCategories.value, trimmed];
  newCategory.value = "";
}
</script>
