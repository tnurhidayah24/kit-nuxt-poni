<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <AppTitlePage
        :eyebrow="$t('posts.path')"
        :title="$t('posts.title')"
        :description="$t('posts.description')"
      >
      </AppTitlePage>

      <div class="flex items-center justify-center gap-x-5">
        <AppCountTip v-if="refreshing || status === 'pending' || isProcessingAction">
          {{ $t('common.loading') }}
        </AppCountTip>

        <button type="button" class="text-sm underline disabled:opacity-50"
          :disabled="isProcessingAction || refreshing || categoriesRefreshing || status === 'pending'"
          @click="refreshArticles">{{ $t("common.refresh") }}</button>
        <AppButtonLinkPrimary to="/posts/new">
          <template #icon>
            <SvgIconPlus class="w-5" />
          </template>

          {{ $t('posts.write') }}
        </AppButtonLinkPrimary>
      </div>
    </header>

    <section class="mt-8" :aria-label="$t('posts.list')">
      <div
        class="flex flex-col gap-3 pb-4 2xl:flex-row 2xl:items-center 2xl:justify-between"
      >
        <div class="relative w-full min-w-0 lg:flex-1">
          <PostFilter
            v-model="activeFilter"
            :counts="data?.counts"
            class="pr-8"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-white to-transparent dark:from-[#111519]"
          />
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <AppSelectSearch
            v-model="selectedAuthor"
            :options="authorOptions"
            :placeholder="$t('posts.allAuthors')"
            :search-placeholder="$t('posts.searchAuthors')"
            :empty-text="$t('posts.unknownAuthor')"
            :aria-label="$t('posts.author')"
            button-class="max-w-44"
            menu-class="w-56"
          />
          <select
            v-model="articleOrder"
            :aria-label="$t('posts.sortArticles')"
            class="h-10 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#111519] dark:text-slate-100"
          >
            <option value="latest">{{ $t('posts.latest') }}</option>
            <option value="az">{{ $t('posts.authorAsc') }}</option>
            <option value="za">{{ $t('posts.authorDesc') }}</option>
          </select>
        <select v-model="quality" :aria-label="$t('editorial.all')" class="h-10 max-w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#111519]">
          <option value="">{{ $t('editorial.all') }}</option>
          <option value="translation">{{ $t('editorial.translation') }}</option>
          <option value="seo">{{ $t('editorial.seo') }}</option>
          <option value="thumbnail">{{ $t('editorial.thumbnail') }}</option>
        </select>
          <AppSelectSearch
            v-model="selectedCategory"
            :disabled="!categoriesData && !selectedCategory"
            :options="categorySelectOptions"
            :placeholder="$t('categories.all')"
            :search-placeholder="$t('categories.search')"
            :empty-text="$t('categories.missing')"
            :aria-label="$t('posts.byCategory')"
            button-class="max-w-52"
            menu-class="w-64"
          />

          <AppSelectSearch
            :model-value="previewLanguage"
            :options="languageSelectOptions"
            :placeholder="$t('common.language')"
            :search-placeholder="$t('common.searchLanguage')"
            :empty-text="$t('common.noLanguage')"
            :aria-label="$t('posts.language')"
            :trigger-text="previewLanguage.toUpperCase()"
            menu-class="w-52"
            @update:model-value="previewLanguage = $event as PostLanguage"
          >
            <template #prefix>
              <svg
                class="size-3.5 text-slate-400 dark:text-slate-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                <path d="M2 12h20" />
              </svg>
            </template>
          </AppSelectSearch>
        </div>
      </div>

      <!-- Bulk action bar -->
      <div
        v-if="selectedIds.length > 0"
        role="region"
        :aria-label="$t('posts.bulk')"
        class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-700/80 dark:bg-white/4"
      >
        <div class="flex items-center gap-3 text-sm">
          <span class="font-medium tabular-nums text-slate-900 dark:text-white">
            {{ $t('posts.selected', selectedIds.length) }}
          </span>
          <button
            type="button"
            class="cursor-pointer text-xs font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            :disabled="isProcessingAction"
            @click="clearSelection"
          >
            {{ $t('common.cancel') }}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <template v-if="activeFilter !== 'trash'">
            <button
              type="button"
              :disabled="isProcessingAction"
              class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/10"
              @click="loadOwners"
            >
              {{ $t('workflow.assign') }}
            </button>
            <template v-if="owners.length">
              <select
                v-model="ownerTarget"
                :disabled="isProcessingAction"
                :aria-label="$t('workflow.assign')"
                class="h-8 max-w-full rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-[#111519] dark:text-slate-100"
              >
                <option value="">{{ $t('workflow.choose') }}</option>
                <option v-for="owner in owners" :key="owner.key" :value="owner.key">
                  {{ owner.name }}
                </option>
              </select>
              <button
                type="button"
                :disabled="!transferItems.length || transferItems.length > 50 || isProcessingAction || refreshing"
                class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-sky-700 transition hover:bg-sky-100/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-sky-300 dark:hover:bg-sky-950/50"
                @click="transfer"
              >
                {{ $t('workflow.move') }} ({{ transferItems.length }})
              </button>
            </template>
          </template>

          <button
            v-if="eligibleBulkCounts.publish > 0"
            type="button"
            :disabled="isProcessingAction"
            class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
            @click="requestBulkAction('publish')"
          >
            {{ $t('common.publish') }} ({{ eligibleBulkCounts.publish }})
          </button>

          <button
            v-if="eligibleBulkCounts.unpublish > 0"
            type="button"
            :disabled="isProcessingAction"
            class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-100/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-amber-300 dark:hover:bg-amber-950/50"
            @click="requestBulkAction('unpublish')"
          >
            {{ $t('common.toDraft') }} ({{ eligibleBulkCounts.unpublish }})
          </button>

          <button
            v-if="eligibleBulkCounts.trash > 0"
            type="button"
            :disabled="isProcessingAction"
            class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-950/50"
            @click="requestBulkAction('trash')"
          >
            {{ $t('common.trash') }} ({{ eligibleBulkCounts.trash }})
          </button>

          <button
            v-if="eligibleBulkCounts.restore > 0"
            type="button"
            :disabled="isProcessingAction"
            class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
            @click="requestBulkAction('restore')"
          >
            {{ $t('common.restore') }} ({{ eligibleBulkCounts.restore }})
          </button>

          <button
            v-if="eligibleBulkCounts.delete > 0"
            type="button"
            :disabled="isProcessingAction"
            class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-950/50"
            @click="requestBulkAction('delete')"
          >
            {{ $t('common.destroy') }} ({{ eligibleBulkCounts.delete }})
          </button>
        </div>
      </div>

      <AppLoadNotice v-if="categoriesError" class="my-3" :message="$t('categories.error')"
        :stale="categoriesStale" :busy="categoriesRefreshing" @retry="retryCategories" />
      <div v-if="status === 'pending'" class="pt-4">
        <AppSkeletonList :count="5" :aria-label="$t('posts.loading')" />
      </div>
      <AppLoadNotice v-if="error" class="mt-4" :message="$t('posts.error')"
        :stale="stale" :busy="refreshing" @retry="refresh" />
      <PostList
        v-if="data"
        v-model:page="currentPage"
        v-model:page-size="pageSize"
        :posts="posts"
        :total="totalFilteredPosts"
        :selected-ids="selectedIds"
        :active-filter="activeFilter"
        :search-query="searchQuery"
        :preview-language="previewLanguage"
        @toggle-select="toggleSelect"
        @toggle-all="toggleSelectAll"
        @action="handlePostAction"
      />
    </section>

    <ClientOnly>
      <AppConfirmModal
        v-model="isConfirmOpen"
        :title="confirmContent.title"
        :description="confirmContent.description"
        :variant="confirmContent.variant"
        :confirm-label="confirmContent.confirmLabel"
        :loading="isProcessingAction"
        size="sm"
        @confirm="confirmPendingAction"
      />
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
import { runStudioBulk } from "#shared/utils/studio-bulk";
import { useStudioGuard } from "~/composables/useStudioGuard";
import { useStudioFeedback } from "~/composables/useStudioFeedback";
import { useListLocation, useArticleScroll } from "~/composables/useListLocation";
import AppLoadNotice from "~/components/app/load-notice.vue";
import { useStudioLists } from "~/stores/studioLists";
import { useStudioList } from "~/composables/useStudioList";
import type { CategoryListData } from "#shared/types/category";
import type {
  PostActionType,
  PostFilterValue,
  PostListData,
  PostListResponse,
} from "#shared/types/post";
import type { PostLanguage } from "#shared/types/post-detail";

const lists = useStudioLists();

definePageMeta({
  layout: "default",
});

const { t, locales, n: formatCount } = useI18n();

const { request, notify } = useStudioFeedback();
const { searchQuery } = useDataSearch();

const activeFilter = ref<PostFilterValue>("all");
const selectedCategory = ref("");
const selectedAuthor = ref("");
const quality = ref("");
const articleOrder = ref("latest");
const previewLanguage = ref<PostLanguage>("id");
const currentPage = ref(1);
const pageSize = ref(10);
const debouncedSearch = useListLocation({
  filter: activeFilter, category: selectedCategory, author: selectedAuthor,
  quality, order: articleOrder, lang: previewLanguage, page: currentPage, size: pageSize,
}, {
  filter: ["all", "published", "draft", "noThumbnail", "trash", "ai"],
  quality: ["", "translation", "seo", "thumbnail"], order: ["latest", "az", "za"], lang: ["id", "en"], size: ["5", "10", "20", "50"],
}, searchQuery, true);
const selectedIds = ref<string[]>([]);
watch([currentPage, activeFilter, selectedCategory, selectedAuthor, quality, articleOrder, pageSize, debouncedSearch], () => {
  selectedIds.value = [];
});

const { data: categoriesData, error: categoriesError, stale: categoriesStale, refreshing: categoriesRefreshing, refresh: retryCategories, reload: reloadCategories } =
  useStudioList<CategoryListData[]>("categories");

watch(categoriesData, (rows, oldRows) => {
  const name = selectedCategory.value;
  if (name && rows && oldRows?.some(row => row.name === name) && !rows.some(row => row.name === name)) {
    selectedCategory.value = "";
    currentPage.value = 1;
  }
});

const categoryOptions = computed(() =>
  [...(categoriesData.value ?? [])].sort((a, b) => b.postCount - a.postCount),
);

const queryParams = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  filter: activeFilter.value,
  ...(quality.value ? { quality: quality.value } : {}),
  order: articleOrder.value,
  ...(selectedAuthor.value ? { author: selectedAuthor.value } : {}),
  ...(selectedCategory.value ? { category: selectedCategory.value } : {}),
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
}));

const { data, status, error, refresh, stale, refreshing, reload } = useStudioList<PostListResponse>("posts", queryParams);

useArticleScroll(() => status.value !== "pending");
const posts = computed<PostListData[]>(() => data.value?.items ?? []);
const totalFilteredPosts = computed(() => data.value?.total ?? 0);

const authorOptions = computed(() => [
  { value: "", label: t("posts.allAuthors") },
  ...(data.value?.authors ?? []).map(({ key, name }) => ({
    value: key,
    label: name || t("posts.unknownAuthor"),
    meta: key.startsWith("ai:") ? "AI" : "",
  })).sort((a, b) => a.label.localeCompare(b.label)),
]);

const categorySelectOptions = computed(() => [
  { value: "", label: t("categories.all") },
  ...categoryOptions.value.map((category) => ({
    value: category.name,
    label: category.name,
    meta: formatCount(category.postCount),
  })),
]);

const languageOptions = computed(() => {
  const codes = new Set<string>(["id", "en"]);
  for (const post of posts.value) {
    for (const key of Object.keys(post.translations ?? {})) {
      codes.add(key);
    }
  }
  return Array.from(codes).map((code) => ({
    value: code as PostLanguage,
    label: locales.value.find((item) => item.code === code)?.name ?? code.toUpperCase(),
  }));
});

const languageSelectOptions = computed(() =>
  languageOptions.value.map((lang) => ({
    value: lang.value,
    label: lang.label,
    badge: lang.value,
  })),
);

async function refreshArticles() {
  if (isProcessingAction.value || refreshing.value || categoriesRefreshing.value) return;
  await Promise.all([refresh(), retryCategories()]);
}

watch(data, (result, previous) => {
  const visible = new Map(result?.items.map(post => [post.id, post.editorVersion]));
  const versions = new Map(previous?.items.map(post => [post.id, post.editorVersion]));
  const remaining = selectedIds.value.filter(id => visible.has(id) && visible.get(id) === versions.get(id));
  if (remaining.length !== selectedIds.value.length) selectedIds.value = remaining;
  if (!result) return;
  if (selectedAuthor.value && !result.authors.some(author => author.key === selectedAuthor.value)) {
    selectedAuthor.value = "";
    currentPage.value = 1;
    return;
  }
  const lastPage = Math.max(1, result.totalPages);
  if (currentPage.value > lastPage) {
    currentPage.value = lastPage;
  }
});

// Selection helpers
const selectedPosts = computed(() => {
  const set = new Set(selectedIds.value);
  return posts.value.filter((post) => set.has(post.id));
});

const eligibleBulkCounts = computed(() => {
  let publish = 0;
  let unpublish = 0;
  let trash = 0;
  let restore = 0;
  let del = 0;

  for (const post of selectedPosts.value) {
    if (post.status === "draft") {
      publish++;
      trash++;
    } else if (post.status === "published") {
      unpublish++;
    } else if (post.status === "trash") {
      restore++;
      del++;
    }
  }

  return { publish, unpublish, trash, restore, delete: del };
});

function toggleSelect(id: string) {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((item) => item !== id);
  } else {
    selectedIds.value = [...selectedIds.value, id];
  }
}

function toggleSelectAll() {
  if (posts.value.length === 0) return;
  const allSelected = posts.value.every((post) =>
    selectedIds.value.includes(post.id),
  );
  selectedIds.value = allSelected ? [] : posts.value.map((post) => post.id);
}

function clearSelection() {
  selectedIds.value = [];
}

function getEligiblePosts(action: PostActionType): PostListData[] {
  switch (action) {
    case "publish":
    case "trash":
      return selectedPosts.value.filter((post) => post.status === "draft");
    case "unpublish":
      return selectedPosts.value.filter((post) => post.status === "published");
    case "restore":
    case "delete":
      return selectedPosts.value.filter((post) => post.status === "trash");
  }
}

// Actions
const isProcessingAction = ref(false);
type Owner = { key: string; name: string };
const owners = ref<Owner[]>([]);
const ownerTarget = ref("");
const transferItems = computed(() => ownerTarget.value ? selectedPosts.value
  .filter(post => post.status !== "trash" && post.authorKey !== ownerTarget.value)
  .map(post => ({ id: post.id, version: post.editorVersion })) : []);
watch(selectedIds, () => { ownerTarget.value = ""; });
async function loadOwners() {
  isProcessingAction.value = true;
  try {
    owners.value = (await request<{ result: Owner[] | null }>("/api/posts/workflow", {
      method: "POST", body: { action: "owners" },
    })).result ?? [];
  } catch { notify(t("workflow.failed"), "error"); }
  finally { isProcessingAction.value = false; }
}
const { confirmAction } = useUnsavedPostChanges();
async function transfer() {
  const target = ownerTarget.value;
  const articles = transferItems.value;
  const owner = owners.value.find(row => row.key === target);
  if (!owner || !articles.length || articles.length > 50 || refreshing.value || isProcessingAction.value) return;
  if (!(await confirmAction(t("workflow.confirm", { name: owner.name, total: articles.length })))) return;
  if (articles !== transferItems.value || target !== ownerTarget.value || refreshing.value || isProcessingAction.value) {
    notify(t("posts.conflict"), "error");
    return;
  }
  isProcessingAction.value = true;
  try {
    await request("/api/posts/workflow", { method: "POST", body: { action: "transfer", target, articles } });
    clearSelection();
    notify(t("workflow.moved", { total: articles.length }));
  } catch (error) {
    notify(t((error as { statusCode?: number }).statusCode === 409 ? "posts.conflict" : "workflow.failed"), "error");
  } finally {
    lists.invalidate("posts");
    isProcessingAction.value = false;
    await reload();
  }
}
const actionNotice = ref<{
  variant: "success" | "error";
  message: string;
} | null>(null);

watch(actionNotice, value => { if (value) notify(value.message, value.variant); });
useStudioGuard(() => false, () => isProcessingAction.value);

const pendingAction = ref<{
  posts: PostListData[];
  action: "publish" | "unpublish" | "trash" | "delete";
} | null>(null);

const isConfirmOpen = computed({
  get: () => pendingAction.value !== null,
  set: (open: boolean) => {
    if (!open && !isProcessingAction.value) {
      pendingAction.value = null;
    }
  },
});

const confirmContent = computed(() => {
  const targets = pendingAction.value?.posts ?? [];
  const isBulk = targets.length > 1;
  const title = targets[0]?.title || t("posts.thisArticle");

  switch (pendingAction.value?.action) {
    case "publish":
      return {
        title: isBulk
          ? t("posts.publishMany", { count: targets.length })
          : t("posts.confirmPublish"),
        description: isBulk
          ? t("posts.publishDetails", { count: targets.length })
          : t("posts.publishDetail", { title }),
        variant: "success" as const,
        confirmLabel: t("common.publish"),
      };
    case "unpublish":
      return {
        title: isBulk
          ? t("posts.unpublishMany", { count: targets.length })
          : t("posts.confirmUnpublish"),
        description: isBulk
          ? t("posts.unpublishDetails", { count: targets.length })
          : t("posts.unpublishDetail", { title }),
        variant: "warning" as const,
        confirmLabel: t("common.toDraft"),
      };
    case "delete":
      return {
        title: isBulk
          ? t("posts.deleteMany", { count: targets.length })
          : t("posts.confirmDelete"),
        description: isBulk
          ? t("posts.deleteDetails", { count: targets.length })
          : t("posts.deleteDetail", { title }),
        variant: "danger" as const,
        confirmLabel: t("common.destroy"),
      };
    default:
      return {
        title: isBulk
          ? t("posts.trashMany", { count: targets.length })
          : t("posts.confirmTrash"),
        description: isBulk
          ? t("posts.trashDetails", { count: targets.length })
          : t("posts.trashDetail", { title }),
        variant: "warning" as const,
        confirmLabel: t("common.trash"),
      };
  }
});

async function handlePostAction(id: string, action: PostActionType) {
  if (isProcessingAction.value) return;

  const target = posts.value.find((post) => post.id === id);
  if (!target) return;

  if (action === "restore") {
    await executePostsAction([target], "restore");
    return;
  }

  pendingAction.value = { posts: [target], action };
}

async function requestBulkAction(action: PostActionType) {
  if (isProcessingAction.value) return;
  const targets = getEligiblePosts(action);
  if (targets.length === 0) return;

  if (action === "restore") {
    await executePostsAction(targets, "restore");
    return;
  }

  pendingAction.value = { posts: targets, action };
}

async function confirmPendingAction() {
  if (!pendingAction.value || isProcessingAction.value) return;
  const { posts: targets, action } = pendingAction.value;
  await executePostsAction(targets, action);
  pendingAction.value = null;
}

async function runSingleApiAction(id: string, action: PostActionType, version: string) {
  const headers = { "x-editor-version": version };
  const encodedId = encodeURIComponent(id);
  if (action === "publish") {
    await request(`/api/posts/${encodedId}/publish`, { headers, method: "POST" });
  } else if (action === "unpublish") {
    await request(`/api/posts/${encodedId}/unpublish`, { headers, method: "POST" });
  } else if (action === "trash") {
    await request(`/api/posts/${encodedId}/trash`, { headers, method: "POST" });
  } else if (action === "restore") {
    await request(`/api/posts/${encodedId}/restore`, { headers, method: "POST" });
  } else {
    await request(`/api/posts/${encodedId}`, { headers, method: "DELETE" });
  }
}

async function executePostsAction(
  targets: PostListData[],
  action: PostActionType,
) {
  if (isProcessingAction.value || !targets.length) return;
  isProcessingAction.value = true;
  actionNotice.value = null;

  const isSingle = targets.length === 1;
  try {
    const result = await runStudioBulk(targets.map(post => post.id), id => runSingleApiAction(id, action, targets.find(post => post.id === id)!.editorVersion));
    const { succeeded, lastStatus } = result;
    const failed = result.failed.length + result.skipped.length;
    const lastErrorMessage = lastStatus === 501 ? t("posts.disabled")
      : lastStatus === 409 ? t("posts.conflict")
      : lastStatus === 422 && action === "publish" ? t("posts.incomplete")
      : t("posts.failed");

    if (failed === 0) {
      const title = targets[0]?.title || t("common.untitled");
      const labelMap: Record<PostActionType, { single: string; bulk: string }> =
        {
          publish: {
            single: t("posts.published", { title }),
            bulk: t("posts.publishedMany", { count: succeeded }),
          },
          unpublish: {
            single: t("posts.unpublished", { title }),
            bulk: t("posts.unpublishedMany", { count: succeeded }),
          },
          trash: {
            single: t("posts.trashed", { title }),
            bulk: t("posts.trashedMany", { count: succeeded }),
          },
          restore: {
            single: t("posts.restored", { title }),
            bulk: t("posts.restoredMany", { count: succeeded }),
          },
          delete: {
            single: t("posts.deleted", { title }),
            bulk: t("posts.deletedMany", { count: succeeded }),
          },
        };
      actionNotice.value = {
        variant: "success",
        message: isSingle ? labelMap[action].single : labelMap[action].bulk,
      };
    } else if (succeeded === 0) {
      actionNotice.value = {
        variant: "error",
        message: isSingle
          ? lastErrorMessage
          : t("posts.allFailed", { count: failed, error: lastErrorMessage }),
      };
    } else {
      actionNotice.value = {
        variant: "error",
        message: t("posts.partial", { count: succeeded, failed, error: lastErrorMessage }),
      };
    }

    const changesCategories = action === "trash" || action === "restore";
    lists.invalidate("posts",
      ...(changesCategories ? ["categories" as const] : []),
      ...(action === "delete" ? ["comments" as const] : []),
    );
    if (![401, 403, 429].includes(lastStatus)) {
      await Promise.all([reload(), changesCategories ? reloadCategories() : undefined]);
    }
    const remaining = new Set([...result.failed, ...result.skipped]);
    selectedIds.value = posts.value.filter(post => remaining.has(post.id)).map(post => post.id);
  } finally {
    isProcessingAction.value = false;
  }
}
</script>
