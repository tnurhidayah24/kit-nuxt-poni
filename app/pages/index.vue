<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <AppTitlePage
        :eyebrow="$t('dashboard.path')"
        :title="$t('dashboard.hello')"
        :description="$t('dashboard.description')"
      />

      <div class="flex items-center justify-center gap-x-5">
        <AppCountTip v-if="isLoading">{{ $t('common.loading') }}</AppCountTip>

        <AppButtonLinkPrimary to="/posts/new">
          <template #icon>
            <SvgIconPlus class="w-5" />
          </template>
          {{ $t('posts.write') }}
        </AppButtonLinkPrimary>
      </div>
    </header>
    <AppLoadNotice v-if="error" class="mt-4" :message="$t('common.unavailable')"
      :stale="stale" :busy="refreshing" @retry="refresh" />

    <!-- Zona 1: 4 Kotak KPI penting (lebar penuh) -->
    <section
      class="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
      :aria-label="$t('dashboard.stats')"
    >
      <NuxtLink
        v-for="stat in stats"
        :key="stat.label"
        :to="stat.to"
        class="group flex flex-col gap-1.5 rounded-2xl border p-5 transition-colors"
        :class="
          stat.highlight
            ? 'border-amber-300/80 bg-amber-50/40 hover:border-amber-400 dark:border-amber-500/35 dark:bg-amber-500/4 dark:hover:border-amber-500/55'
            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-white/2 dark:hover:border-slate-700'
        "
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
            {{ stat.label }}
          </span>
          <span
            v-if="stat.highlight && !stat.loading"
            class="size-2 shrink-0 rounded-full bg-amber-500"
            aria-hidden="true"
          />
        </div>

        <span
          v-if="stat.loading"
          class="mt-0.5 h-8 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
        />
        <span
          v-else
          class="text-2xl font-semibold tracking-tight tabular-nums transition-colors"
          :class="
            stat.highlight
              ? 'text-amber-700 dark:text-amber-300'
              : 'text-slate-900 group-hover:text-primary dark:text-white'
          "
        >
          {{ stat.failed ? '—' : formatCount(stat.value) }}
        </span>

        <span class="text-xs text-slate-400 dark:text-slate-500">
          {{ stat.failed ? $t('common.unavailable') : stat.loading ? $t('common.loading') : stat.hint }}
        </span>
      </NuxtLink>
    </section>

    <!-- Zona 2: Artikel terakhir diubah (flat) + Antrean moderasi (kotak prioritas) -->
    <section
      class="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(20rem,1fr)]"
    >
      <!-- Kiri: flat tanpa kotak luar -->
      <div class="min-w-0">
        <div
          class="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          <h2 class="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {{ $t('dashboard.recent') }}
          </h2>
          <NuxtLink
            to="/posts"
            class="text-xs font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-white"
          >
            {{ $t('dashboard.viewAll') }}
          </NuxtLink>
        </div>

        <div
          v-if="status === 'pending'"
          class="divide-y divide-slate-200 dark:divide-slate-800/80"
        >
          <div v-for="i in 5" :key="i" class="flex items-center gap-3.5 py-3.5">
            <div
              class="hidden aspect-16/10 w-20 shrink-0 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 sm:block"
            />
            <div class="min-w-0 flex-1 space-y-2">
              <div
                class="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
              />
              <div
                class="h-3 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        <p
          v-if="overview && !recentPosts.length"
          class="py-6 text-sm text-slate-500 dark:text-slate-400"
        >
          {{ $t('dashboard.noPosts') }}
        </p>

        <ul v-else-if="overview" class="divide-y divide-slate-200 dark:divide-slate-800/80">
          <li v-for="post in recentPosts" :key="post.id">
            <NuxtLink
              :to="`/posts/${post.id}`"
              class="group flex items-center gap-3.5 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/2"
            >
              <div
                class="hidden aspect-16/10 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/70 sm:flex sm:items-center sm:justify-center"
              >
                <img
                  v-if="post.thumbnailUrl"
                  :src="post.thumbnailUrl"
                  :alt="post.title || $t('posts.thumbnail')"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />
                <SvgIconImageOff
                  v-else
                  class="size-4 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
              </div>

              <div class="min-w-0 flex-1">
                <p
                  class="truncate text-sm font-medium text-slate-900 transition-colors group-hover:text-primary dark:text-slate-100 dark:group-hover:text-white"
                >
                  {{ post.title }}
                </p>
                <div
                  class="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
                >
                  <AppBadge
                    v-if="post.status === 'published'"
                    variant="success"
                  >
                    {{ $t('common.published') }}
                  </AppBadge>
                  <AppBadge
                    v-else-if="post.status === 'draft'"
                    variant="warning"
                  >
                    {{ $t('common.draft') }}
                  </AppBadge>
                  <AppBadge v-else-if="post.status === 'trash'" variant="muted">
                    {{ $t('common.trashed') }}
                  </AppBadge>
                  <span class="tabular-nums">
                    {{ cleanModifiedDate(post) }}
                  </span>
                </div>
              </div>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- Kanan: dalam kotak karena area aksi penting -->
      <aside
        class="min-w-0 rounded-2xl border p-5"
        :class="
          pendingCommentsCount > 0
            ? 'border-amber-300/80 bg-amber-50/25 dark:border-amber-500/30 dark:bg-amber-500/3'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-white/2'
        "
      >
        <div
          class="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-200/80 dark:border-slate-800"
        >
          <h2 class="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {{ $t('dashboard.queue') }}
          </h2>
          <AppBadge v-if="pendingCommentsCount > 0" variant="warning">
            {{ formatCount(pendingCommentsCount) }} {{ $t('dashboard.pending') }}
          </AppBadge>
        </div>

        <div
          v-if="status === 'pending'"
          class="divide-y divide-slate-200 dark:divide-slate-800/80"
        >
          <div v-for="i in 3" :key="i" class="flex items-start gap-3 py-3.5">
            <div
              class="size-8 shrink-0 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800"
            />
            <div class="min-w-0 flex-1 space-y-2">
              <div
                class="h-3.5 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
              />
              <div
                class="h-3 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        <div v-if="pendingComments.length > 0">
          <ul class="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            <li
              v-for="comment in pendingComments"
              :key="comment.id"
            >
              <NuxtLink
                to="/comment?status=pending"
                class="group flex items-start gap-3 py-3.5 transition-opacity hover:opacity-90"
              >
                <div
                  class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  aria-hidden="true"
                >
                  {{ avatarInitial(comment.author) }}
                </div>

                <div class="min-w-0 flex-1 space-y-1">
                  <p
                    class="truncate text-sm font-medium text-slate-900 transition-colors group-hover:text-primary dark:text-slate-100 dark:group-hover:text-white"
                  >
                    {{ comment.author }}
                  </p>
                  <p
                    class="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400"
                  >
                    {{ comment.message }}
                  </p>
                  <p
                    v-if="comment.threadTitle"
                    class="truncate text-[11px] text-slate-400 dark:text-slate-500"
                  >
                    {{ comment.threadTitle }}
                  </p>
                </div>
              </NuxtLink>
            </li>
          </ul>

          <div
            class="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800"
          >
            <NuxtLink
              to="/comment?status=pending"
              class="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15"
            >
              {{ $t('dashboard.review') }}
            </NuxtLink>
          </div>
        </div>

        <div v-else-if="overview" class="flex flex-col items-center px-4 py-8 text-center">
          <div
            class="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
            aria-hidden="true"
          >
            <svg
              class="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <p
            class="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {{ $t('dashboard.clear') }}
          </p>
          <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {{ $t('dashboard.noPending') }}
          </p>
          <NuxtLink
            to="/comment?status=pending"
            class="mt-4 text-xs font-medium text-slate-600 transition-colors hover:text-primary dark:text-slate-300 dark:hover:text-white"
          >
            {{ $t('dashboard.viewComments') }}
          </NuxtLink>
        </div>
      </aside>
    </section>

    <!-- Zona 3: Kategori teratas (flat) + Akses cepat (flat) -->
    <section
      class="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(20rem,1fr)]"
    >
      <div class="min-w-0">
        <div
          class="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          <h2 class="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {{ $t('dashboard.top') }}
          </h2>
          <NuxtLink
            to="/category"
            class="text-xs font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-white"
          >
            {{ $t('categories.all') }} <span v-if="overview">({{ formatCount(overview.category_count) }})</span> →
          </NuxtLink>
        </div>

        <div v-if="status === 'pending'" class="space-y-3 pt-4">
          <div
            v-for="i in 5"
            :key="i"
            class="h-5 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
          />
        </div>

        <div
          v-else-if="topCategories.length"
          class="divide-y divide-slate-200 dark:divide-slate-800/80"
        >
          <div
            v-for="category in topCategories"
            :key="category.name"
            class="grid grid-cols-[minmax(0,1fr)_5.5rem_4.5rem] items-center gap-4 py-3"
          >
            <span
              class="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              {{ category.name }}
            </span>

            <div
              class="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              aria-hidden="true"
            >
              <div
                class="h-full rounded-full bg-slate-400 dark:bg-slate-500"
                :style="{
                  width: `${getCategoryBarWidth(category.postCount)}%`,
                }"
              />
            </div>

            <span
              class="text-right text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400"
            >
              {{ formatCount(category.postCount) }} {{ $t('posts.item', category.postCount) }}
            </span>
          </div>
        </div>
        <p v-else-if="overview" class="py-4 text-sm text-slate-500 dark:text-slate-400">
          {{ $t('categories.empty') }}
        </p>
      </div>

      <div class="min-w-0">
        <div class="border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {{ $t('dashboard.quick') }}
          </h2>
        </div>

        <ul class="divide-y divide-slate-200 dark:divide-slate-800/80">
          <li v-for="action in quickActions" :key="action.to">
            <NuxtLink
              :to="action.to"
              class="group flex items-center justify-between gap-3 py-3.5 text-sm transition-colors hover:bg-slate-50/80 dark:hover:bg-white/2"
            >
              <span
                class="font-medium text-slate-800 transition-colors group-hover:text-primary dark:text-slate-200 dark:group-hover:text-white"
              >
                {{ action.label }}
              </span>
              <span
                class="text-xs text-slate-400 transition-transform group-hover:translate-x-0.5 dark:text-slate-500"
              >
                →
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import AppLoadNotice from "~/components/app/load-notice.vue";
import { useStudioList } from "~/composables/useStudioList";
import type { StudioOverview } from "#shared/types/studio-summary";

definePageMeta({
  layout: "default",
});

const { t, n: formatCount } = useI18n();

function avatarInitial(author: string) {
  return Array.from(author.trim())[0]?.toLocaleUpperCase() || "?";
}

const { formatDate, formatTime } = useStudioDate();
function cleanModifiedDate({ modifiedAtIso }: StudioOverview["posts"][number]) {
  return `${formatDate(modifiedAtIso)} · ${formatTime(modifiedAtIso)}`;
}

const { data: overview, status, error, stale, refreshing, refresh } =
  useStudioList<StudioOverview>("overview");
const isLoading = computed(() => status.value === "pending");

let preloadTimer: number | undefined;
function schedulePreload() {
  preloadTimer = window.setTimeout(() => {
    if (document.hidden) return;
    void Promise.allSettled(["/posts", "/category"].map((path) => preloadRouteComponents(path)));
  }, 250);
}
onMounted(() => {
  if (!isLoading.value) schedulePreload();
  else watch(isLoading, schedulePreload, { once: true });
});
onBeforeUnmount(() => { if (preloadTimer !== undefined) window.clearTimeout(preloadTimer); });

const recentPosts = computed(() => overview.value?.posts ?? []);
const pendingComments = computed(() => overview.value?.comments ?? []);
const pendingCommentsCount = computed(() => overview.value?.pending_count ?? 0);
const topCategories = computed(() => overview.value?.categories ?? []);
const maxTopCategoryCount = computed(() =>
  Math.max(1, ...topCategories.value.map((c) => c.postCount)),
);

function getCategoryBarWidth(count: number) {
  return Math.max(4, Math.round((count / maxTopCategoryCount.value) * 100));
}

const stats = computed(() => [
  {
    label: t("dashboard.published"),
    value: overview.value?.published ?? 0,
    hint: t("dashboard.active", { count: formatCount(overview.value?.active ?? 0) }),
    to: "/posts?filter=published",
    loading: status.value === "pending",
    failed: status.value === "error",
    highlight: false,
  },
  {
    label: t("common.draft"),
    value: overview.value?.draft ?? 0,
    hint: t("dashboard.unpublished"),
    to: "/posts?filter=draft",
    loading: status.value === "pending",
    failed: status.value === "error",
    highlight: false,
  },
  {
    label: t("common.noImage"),
    value: overview.value?.missing ?? 0,
    hint: t("dashboard.needsImage"),
    to: "/posts?filter=noThumbnail",
    loading: status.value === "pending",
    failed: status.value === "error",
    highlight: (overview.value?.missing ?? 0) > 0,
  },
  {
    label: t("dashboard.moderation"),
    value: pendingCommentsCount.value,
    hint: t("dashboard.waiting"),
    to: "/comment?status=pending",
    loading: status.value === "pending",
    failed: status.value === "error",
    highlight: pendingCommentsCount.value > 0,
  },
]);

const quickActions = computed(() => [
  { label: t("dashboard.write"), to: "/posts/new" },
  { label: t("dashboard.media"), to: "/media" },
  { label: t("dashboard.comments"), to: "/comment" },
]);
</script>
