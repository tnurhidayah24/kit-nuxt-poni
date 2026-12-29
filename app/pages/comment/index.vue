<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <AppTitlePage
        :eyebrow="$t('comments.eyebrow')"
        :title="$t('comments.title')"
        :description="$t('comments.description')"
      >
      </AppTitlePage>
    </header>

    <section class="mt-8" :aria-label="$t('comments.list')">
      <!-- Toolbar: filter pills + refresh -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div class="relative min-w-0 flex-1">
          <DataFilter
            v-model="activeFilter"
            :options="filterOptions"
            :label="$t('comments.filter')"
            :disabled="busy"
            scrollable
            class="pr-8"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-white to-transparent dark:from-[#111519]"
          />
        </div>

        <button
          type="button"
          class="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#111519] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
          :disabled="loading || busy"
          @click="load(true)"
        >
          {{ loading ? $t('comments.loadingShort') : $t('comments.refresh') }}
        </button>
      </div>

      <!-- Loading skeleton -->
      <div
        v-if="loading && !comments.length"
        :aria-label="$t('comments.loading')"
        class="grid gap-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 lg:grid-cols-[minmax(19rem,23rem)_minmax(0,1fr)]"
      >
        <div
          class="divide-y divide-slate-200 border-slate-200 dark:divide-slate-800 dark:border-slate-800 lg:border-r"
        >
          <div v-for="i in 4" :key="i" class="space-y-2 p-4">
            <div
              class="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
            />
            <div
              class="h-3 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800"
            />
            <div
              class="h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
            />
          </div>
        </div>
        <div class="hidden space-y-4 p-6 lg:block">
          <div
            class="h-5 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800"
          />
          <div
            class="h-16 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
          />
          <div
            class="h-16 w-5/6 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
          />
        </div>
      </div>

      <!-- Error state -->
      <div v-else-if="loadError && !comments.length" class="pt-4">
        <AppNotification variant="error">
          {{ $t('comments.failed') }}
          <button type="button" class="ml-2 underline" @click="load(true)">
            {{ $t('comments.retry') }}
          </button>
        </AppNotification>
      </div>

      <!-- Empty state -->
      <DataEmpty
        v-else-if="!articleGroups.length"
        :title="
          searchQuery.trim()
            ? $t('comments.searchEmptyTitle')
            : activeFilter !== 'all'
              ? $t('comments.filterEmptyTitle')
              : $t('comments.empty')
        "
        :description="
          searchQuery.trim() ? $t('comments.searchEmptyDescription') : undefined
        "
      >
        <template v-if="searchQuery.trim()" #action>
          <AppButtonSecondary @click="clearSearch">
            {{ $t('comments.resetSearch') }}
          </AppButtonSecondary>
        </template>
      </DataEmpty>

      <!-- Inbox Split-Pane Layout -->
      <div
        v-else
        class="grid overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111519] lg:grid-cols-[minmax(19rem,23rem)_minmax(0,1fr)]"
      >
        <!-- Left Pane: Inbox Thread List -->
        <aside
          :aria-label="$t('comments.inbox')"
          class="min-w-0 border-slate-200 dark:border-slate-800 lg:border-r"
          :class="showMobileDetail ? 'hidden lg:block' : 'block'"
        >
          <div
            class="inbox-scroll divide-y divide-slate-200 dark:divide-slate-800/80 lg:max-h-[calc(100dvh-19rem)] lg:min-h-112 lg:overflow-y-auto"
          >
            <button
              v-for="article in articleGroups"
              :key="article.key"
              type="button"
              class="relative flex w-full cursor-pointer flex-col gap-1.5 px-4 py-4 text-left transition-colors"
              :class="
                selectedGroup?.key === article.key
                  ? 'bg-slate-100/80 dark:bg-white/6'
                  : 'hover:bg-slate-50/80 dark:hover:bg-white/2.5'
              "
              @click="selectArticle(article.key)"
            >
              <!-- Active indicator bar -->
              <span
                v-if="selectedGroup?.key === article.key"
                aria-hidden="true"
                class="absolute inset-y-0 left-0 w-0.5 bg-primary dark:bg-white"
              />

              <div class="flex items-start justify-between gap-2">
                <p
                  class="line-clamp-1 text-sm font-semibold tracking-[-0.01em]"
                  :class="
                    selectedGroup?.key === article.key
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-800 dark:text-slate-200'
                  "
                >
                  {{ article.title }}
                </p>

                <span
                  v-if="article.pendingCount > 0"
                  class="inline-flex shrink-0 items-center justify-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                >
                  {{ formatCount(article.pendingCount) }}
                </span>
              </div>

              <p
                class="line-clamp-1 text-xs text-slate-500 dark:text-slate-400"
              >
                <span class="font-medium text-slate-600 dark:text-slate-300">
                  {{ article.latestAuthor }}:
                </span>
                {{ article.latestMessage }}
              </p>

              <div
                class="flex items-center justify-between gap-2 pt-0.5 text-[11px] tabular-nums text-slate-400 dark:text-slate-500"
              >
                <span>{{ formatDate(article.latestCreatedAt) }}</span>
                <span>{{ formatCount(article.totalComments) }} {{ $t('comments.item', article.totalComments) }}</span>
              </div>
            </button>
          </div>
        </aside>

        <!-- Right Pane: Conversation Detail -->
        <div
          class="min-w-0"
          :class="showMobileDetail ? 'block' : 'hidden lg:block'"
        >
          <template v-if="selectedGroup">
            <!-- Detail Header -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  class="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
                  :aria-label="$t('comments.back')"
                  @click="showMobileDetail = false"
                >
                  <svg
                    class="size-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>

                <span
                  class="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                >
                  {{ $t('editor.article') }}
                </span>

                <NuxtLink
                  v-if="
                    selectedGroup.threadUrl &&
                    selectedGroup.threadUrl.startsWith('/')
                  "
                  :to="selectedGroup.threadUrl"
                  class="min-w-0 truncate text-[15px] font-semibold tracking-[-0.01em] text-slate-900 transition-colors hover:text-primary hover:underline underline-offset-4 dark:text-slate-100 dark:hover:text-white"
                >
                  {{ selectedGroup.title }}
                </NuxtLink>
                <a
                  v-else-if="selectedGroup.threadUrl"
                  :href="selectedGroup.threadUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="min-w-0 truncate text-[15px] font-semibold tracking-[-0.01em] text-slate-900 transition-colors hover:text-primary hover:underline underline-offset-4 dark:text-slate-100 dark:hover:text-white"
                >
                  {{ selectedGroup.title }}
                </a>
                <span
                  v-else
                  class="min-w-0 truncate text-[15px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-slate-100"
                >
                  {{ selectedGroup.title }}
                </span>
              </div>

              <span
                class="shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400"
              >
                {{ formatCount(selectedGroup.totalComments) }} {{ $t('comments.item', selectedGroup.totalComments) }}
              </span>
            </div>

            <!-- Thread List (preserving smooth 1px reply connector tree) -->
            <div
              class="inbox-scroll px-5 py-6 lg:max-h-[calc(100dvh-23.5rem)] lg:overflow-y-auto"
            >
              <ul class="space-y-6">
                <li
                  v-for="thread in selectedGroup.threads"
                  :key="thread.root.comment.id"
                  class="min-w-0"
                >
                  <!-- Root comment node -->
                  <div class="min-w-0 space-y-1.5">
                    <p
                      v-if="thread.root.missingParent"
                      class="text-xs text-slate-500 dark:text-slate-400"
                    >
                      {{ $t('comments.missingParent') }}
                    </p>

                    <div class="relative flex items-start gap-3">
                      <div class="flex shrink-0 flex-col items-center">
                        <div
                          class="relative z-10 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          aria-hidden="true"
                        >
                          <img
                            v-if="
                              thread.root.comment.avatarUrl &&
                              !failedAvatars.has(thread.root.comment.id)
                            "
                            :src="thread.root.comment.avatarUrl"
                            alt=""
                            width="32"
                            height="32"
                            loading="lazy"
                            referrerpolicy="no-referrer"
                            class="h-full w-full object-cover"
                            @error="failedAvatars.add(thread.root.comment.id)"
                          />
                          <span v-else>{{
                            avatarInitial(thread.root.comment.author)
                          }}</span>
                        </div>
                      </div>

                      <span
                        v-if="thread.replies.length"
                        aria-hidden="true"
                        class="tree-avatar-connector absolute top-8 -bottom-2.5 left-4 w-0"
                      />

                      <div class="min-w-0 flex-1 space-y-1">
                        <div
                          class="flex flex-wrap items-center gap-x-2 gap-y-1"
                        >
                          <span
                            class="text-sm font-semibold text-slate-900 dark:text-slate-100"
                          >
                            {{ thread.root.comment.author }}
                          </span>

                          <span
                            v-if="thread.root.comment.isAdmin"
                            class="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                          >
                            Admin
                          </span>

                          <AppBadge
                            v-if="thread.root.comment.status === 'pending'"
                            variant="warning"
                          >
                            {{ $t('comments.statusPending') }}
                          </AppBadge>
                          <AppBadge
                            v-else-if="thread.root.comment.status === 'hidden'"
                            variant="muted"
                          >
                            {{ $t('comments.statusHidden') }}
                          </AppBadge>

                          <time
                            class="text-xs tabular-nums text-slate-500 dark:text-slate-400"
                          >
                            {{ formatDate(thread.root.comment.createdAt) }}
                          </time>
                        </div>

                        <p
                          class="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-700 dark:text-slate-300"
                        >
                          {{ thread.root.comment.message }}
                        </p>

                        <!-- Action row: Balas + Moderasi (Setujui / Tampilkan / Sembunyikan) + Hapus -->
                        <div
                          class="-ml-2 flex flex-wrap items-center gap-1 pt-0.5"
                        >
                          <button
                            v-if="!thread.root.comment.parent"
                            type="button"
                            :disabled="busy"
                            class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-slate-800"
                            @click="openReply(thread.root.comment.id)"
                          >
                            {{ $t('comments.reply') }}
                          </button>

                          <button
                            v-if="
                              thread.root.comment.status === 'pending' ||
                              thread.root.comment.status === 'hidden'
                            "
                            type="button"
                            :disabled="busy"
                            class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                            @click="
                              moderateComment(
                                thread.root.comment.id,
                                'published',
                              )
                            "
                          >
                            {{
                              thread.root.comment.status === "pending"
                                ? $t('comments.approve')
                                : $t('comments.show')
                            }}
                          </button>

                          <button
                            v-if="thread.root.comment.status !== 'hidden'"
                            type="button"
                            :disabled="busy"
                            class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-amber-700 transition hover:bg-amber-50 disabled:opacity-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                            @click="
                              moderateComment(thread.root.comment.id, 'hidden')
                            "
                          >
                            {{ $t('comments.hide') }}
                          </button>

                          <button
                            type="button"
                            :disabled="busy"
                            class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            @click="deleteTarget = thread.root.comment"
                          >
                            {{ $t('comments.delete') }}
                          </button>
                        </div>

                        <!-- Polished compact inline reply composer -->
                        <form
                          v-if="replyId === thread.root.comment.id"
                          class="mt-2 max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 transition-colors focus-within:border-slate-400 focus-within:bg-white dark:border-slate-700/80 dark:bg-white/3 dark:focus-within:border-slate-500 dark:focus-within:bg-white/4"
                          @submit.prevent="sendReply(thread.root.comment.id)"
                        >
                          <label
                            :for="'reply-' + thread.root.comment.id"
                            class="sr-only"
                          >
                            {{ $t('comments.replyLabel') }}
                          </label>
                          <textarea
                            :id="'reply-' + thread.root.comment.id"
                            v-model="replyText"
                            rows="3"
                            maxlength="10000"
                            :disabled="busy"
                            :placeholder="$t('comments.replyPlaceholder')"
                            class="block w-full resize-none bg-transparent px-3.5 pt-3 pb-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                          />
                          <div
                            class="flex items-center justify-end gap-2 px-2.5 pb-2.5"
                          >
                            <button
                              type="button"
                              :disabled="busy"
                              class="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg px-3 text-xs font-medium text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                              @click="openReply(null)"
                            >
                              {{ $t('comments.cancel') }}
                            </button>
                            <button
                              type="submit"
                              :disabled="busy || !replyText.trim()"
                              class="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                            >
                              {{ busy ? $t('comments.sending') : $t('comments.send') }}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>

                    <!-- Level 2: replies under root comment -->
                    <ul v-if="thread.replies.length" class="ml-4 pt-1">
                      <li
                        v-for="(reply, replyIndex) in thread.replies"
                        :key="reply.comment.id"
                        class="tree-branch tree-branch--reply relative pl-6 sm:pl-7"
                        :class="
                          replyIndex === thread.replies.length - 1
                            ? 'tree-branch--last pb-0'
                            : 'pb-3'
                        "
                      >
                        <div class="flex items-start gap-3 pt-2">
                          <div
                            class="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            aria-hidden="true"
                          >
                            <img
                              v-if="
                                reply.comment.avatarUrl &&
                                !failedAvatars.has(reply.comment.id)
                              "
                              :src="reply.comment.avatarUrl"
                              alt=""
                              width="28"
                              height="28"
                              loading="lazy"
                              referrerpolicy="no-referrer"
                              class="h-full w-full object-cover"
                              @error="failedAvatars.add(reply.comment.id)"
                            />
                            <span v-else>{{
                              avatarInitial(reply.comment.author)
                            }}</span>
                          </div>

                          <div class="min-w-0 flex-1 space-y-1">
                            <div
                              class="flex flex-wrap items-center gap-x-2 gap-y-1"
                            >
                              <span
                                class="text-sm font-semibold text-slate-900 dark:text-slate-100"
                              >
                                {{ reply.comment.author }}
                              </span>

                              <span
                                v-if="reply.comment.isAdmin"
                                class="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                              >
                                Admin
                              </span>

                              <AppBadge
                                v-if="reply.comment.status === 'pending'"
                                variant="warning"
                              >
                                {{ $t('comments.statusPending') }}
                              </AppBadge>
                              <AppBadge
                                v-else-if="reply.comment.status === 'hidden'"
                                variant="muted"
                              >
                                {{ $t('comments.statusHidden') }}
                              </AppBadge>

                              <time
                                class="text-xs tabular-nums text-slate-500 dark:text-slate-400"
                              >
                                {{ formatDate(reply.comment.createdAt) }}
                              </time>
                            </div>

                            <p
                              class="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-700 dark:text-slate-300"
                            >
                              {{ reply.comment.message }}
                            </p>

                            <div
                              class="-ml-2 flex flex-wrap items-center gap-1 pt-0.5"
                            >
                              <button
                                v-if="
                                  reply.comment.status === 'pending' ||
                                  reply.comment.status === 'hidden'
                                "
                                type="button"
                                :disabled="busy"
                                class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                                @click="
                                  moderateComment(reply.comment.id, 'published')
                                "
                              >
                                {{
                                  reply.comment.status === "pending"
                                    ? $t('comments.approve')
                                    : $t('comments.show')
                                }}
                              </button>

                              <button
                                v-if="reply.comment.status !== 'hidden'"
                                type="button"
                                :disabled="busy"
                                class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-amber-700 transition hover:bg-amber-50 disabled:opacity-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                                @click="
                                  moderateComment(reply.comment.id, 'hidden')
                                "
                              >
                                {{ $t('comments.hide') }}
                              </button>

                              <button
                                type="button"
                                :disabled="busy"
                                class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                @click="deleteTarget = reply.comment"
                              >
                                {{ $t('comments.delete') }}
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    </ul>
                  </div>
                </li>
              </ul>
            </div>
          </template>
        </div>
      </div>

      <!-- Load more -->
      <div v-if="comments.length && (nextCursor || loadError)" class="pt-4">
        <AppNotification v-if="loadError" variant="error" class="mb-3">
          {{ $t('comments.failed') }}
          <button type="button" class="ml-2 underline" :disabled="busy || loading" @click="load(retryReset)">{{ $t("common.retry") }}</button>
        </AppNotification>
        <AppButtonSecondary
          v-if="nextCursor && !loadError"
          type="button"
          :disabled="loading || busy"
          @click="load(false)"
        >
          {{ loading ? $t('comments.loading') : $t('comments.more') }}
        </AppButtonSecondary>
      </div>
    </section>

    <ClientOnly>
      <AppConfirmModal
        v-model="confirmOpen"
        :title="$t('comments.deleteTitle')"
        :description="$t('comments.deleteDescription')"
        :confirm-label="$t('comments.delete')"
        :cancel-label="$t('comments.cancel')"
        :loading="busy"
        variant="danger"
        @confirm="deleteComment"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { useStudioGuard } from "~/composables/useStudioGuard";
import { useStudioFeedback } from "~/composables/useStudioFeedback";
import { useListLocation } from "~/composables/useListLocation";
import { canKeepList, responseStatus, commentQuery } from "#shared/utils/studio-data";
import { useStudioLists } from "~/stores/studioLists";
import { listKey, listLifetime } from "#shared/utils/studio-cache";
import type { StudioComment, StudioCommentPage } from "#shared/types/comment";
import { buildCommentTree } from "#shared/utils/comment-tree";

const lists = useStudioLists();

type CommentFilterValue = "all" | "pending" | "published" | "hidden";

definePageMeta({ layout: "default" });

const { t, locale, n: formatCount } = useI18n();
const { request, notify } = useStudioFeedback();
const { searchQuery, clearSearch } = useDataSearch();

const comments = ref<StudioComment[]>([]);
const activeFilter = ref<CommentFilterValue>("all");
const totals = ref<Partial<Record<CommentFilterValue, number>>>({});
const search = useListLocation({ status: activeFilter }, { status: ["pending", "published", "hidden", "all"] }, searchQuery, true);
watch([activeFilter, search], ([, term], [, previous]) => {
  if (term !== previous) totals.value = {};
  comments.value = [];
  nextCursor.value = null;
  selectedArticleKey.value = null;
  showMobileDetail.value = false;
  void load(true, false);
});
const failedAvatars = reactive(new Set<string>());
const selectedArticleKey = ref<string | null>(null);
const showMobileDetail = ref(false);

function avatarInitial(author: string) {
  return Array.from(author.trim())[0]?.toLocaleUpperCase() || "?";
}

const filterOptions = computed(() => {
  const options: [CommentFilterValue, string][] = [
    ["all", t("common.all")],
    ["pending", t("dashboard.moderation")],
    ["published", t("common.published")],
    ["hidden", t("comments.hiddenFilter")],
  ];
  return options.map(([value, label]) => {
    const total = totals.value[value];
    return { value, label: total === undefined ? label : label + " (" + formatCount(total) + ")" };
  });
});

type CommentRow = ReturnType<typeof buildCommentTree>[number];

interface CommentThread {
  root: CommentRow;
  replies: CommentRow[];
}

interface ArticleCommentGroup {
  key: string;
  title: string;
  threadUrl: string | null;
  threads: CommentThread[];
  totalComments: number;
  pendingCount: number;
  latestAuthor: string;
  latestMessage: string;
  latestCreatedAt: string;
  latestTimestamp: number;
}

const articleGroups = computed<ArticleCommentGroup[]>(() => {
  const rows = buildCommentTree(comments.value);
  const byArticle = new Map<string, ArticleCommentGroup>();
  let currentThread: CommentThread | null = null;

  for (const row of rows) {
    const key = row.comment.threadUrl || row.comment.threadTitle || "unknown";
    const ts = new Date(
      /(?:Z|[+-]\d\d:\d\d)$/.test(row.comment.createdAt)
        ? row.comment.createdAt
        : `${row.comment.createdAt}Z`,
    ).getTime();
    const validTs = Number.isNaN(ts) ? 0 : ts;

    let group = byArticle.get(key);
    if (!group) {
      group = {
        key,
        title: row.comment.threadTitle || t("comments.untitled"),
        threadUrl: row.comment.threadUrl,
        threads: [],
        totalComments: 0,
        pendingCount: 0,
        latestAuthor: row.comment.author,
        latestMessage: row.comment.message,
        latestCreatedAt: row.comment.createdAt,
        latestTimestamp: validTs,
      };
      byArticle.set(key, group);
    } else if (validTs >= group.latestTimestamp) {
      group.latestAuthor = row.comment.author;
      group.latestMessage = row.comment.message;
      group.latestCreatedAt = row.comment.createdAt;
      group.latestTimestamp = validTs;
    }

    if (
      row.depth === 0 ||
      !currentThread ||
      currentThread.root.comment.threadUrl !== row.comment.threadUrl
    ) {
      currentThread = { root: row, replies: [] };
      group.threads.push(currentThread);
    } else {
      currentThread.replies.push(row);
    }

    if (row.comment.status === "pending") {
      group.pendingCount += 1;
    }
    group.totalComments += 1;
  }

  return Array.from(byArticle.values()).sort(
    (a, b) => b.latestTimestamp - a.latestTimestamp,
  );
});

const selectedGroup = computed<ArticleCommentGroup | null>(() => {
  if (!articleGroups.value.length) return null;
  return (
    articleGroups.value.find(
      (group) => group.key === selectedArticleKey.value,
    ) ??
    articleGroups.value[0] ??
    null
  );
});

function selectArticle(key: string) {
  selectedArticleKey.value = key;
  showMobileDetail.value = true;
}

watch(articleGroups, (groups) => {
  if (!groups.length) {
    selectedArticleKey.value = null;
    showMobileDetail.value = false;
    return;
  }
  if (!groups.some((group) => group.key === selectedArticleKey.value)) {
    selectedArticleKey.value = groups[0]!.key;
  }
});

const nextCursor = ref<string | null>(null);
const loading = ref(true);
const busy = ref(false);
const loadError = ref(false);
const retryReset = ref(true);
const notice = ref("");
const noticeType = ref<"success" | "error">("success");
const replyId = ref<string | null>(null);
const replyText = ref("");
const deleteTarget = ref<StudioComment | null>(null);

const confirmOpen = computed({
  get: () => !!deleteTarget.value,
  set: (value) => {
    if (!value && !busy.value) deleteTarget.value = null;
  },
});

const requestFetch = request;
const { confirmLeavingPost } = useUnsavedPostChanges();
useStudioGuard(() => Boolean(replyText.value.trim()), () => busy.value);
watch(notice, value => notify(value, noticeType.value), { flush: "sync" });
let loadSequence = 0;

async function load(reset: boolean, force = true) {
  if (!reset && (loading.value || !nextCursor.value)) return;
  const filter = activeFilter.value;
  const term = search.value;
  const params = { ...commentQuery(filter), ...(term ? { search: term } : {}) };
  const sequence = ++loadSequence;
  retryReset.value = reset;
  loading.value = true;
  loadError.value = false;
  try {
    const result = reset
      ? await lists.read(listKey("comments", params), listLifetime.comments,
          () => requestFetch<StudioCommentPage>("/api/comments", { query: params, retry: 0, timeout: 20_000 }), force)
      : await requestFetch<StudioCommentPage>("/api/comments", {
          query: { ...params, cursor: nextCursor.value }, retry: 0, timeout: 20_000,
        });
    if (sequence !== loadSequence || filter !== activeFilter.value || term !== search.value) return;
    if (reset && force) totals.value = {};
    totals.value[filter] = result.total;
    if (reset) failedAvatars.clear();
    const existing = reset ? [] : comments.value;
    const ids = new Set(existing.map((item) => item.id));
    const merged = [...existing];
    for (const comment of result.comments) {
      if (ids.has(comment.id)) continue;
      ids.add(comment.id);
      merged.push(comment);
    }
    comments.value = merged;
    nextCursor.value = result.nextCursor;
    if (filter === "all" && !result.nextCursor && comments.value.length === result.total) {
      for (const status of ["pending", "published", "hidden"] as const) {
        totals.value[status] = comments.value.filter(item => (item.status || "published") === status).length;
      }
    }
  } catch (cause) {
    if (sequence !== loadSequence || filter !== activeFilter.value || term !== search.value) return;
    if ((!canKeepList(cause) && reset) || [401, 403].includes(responseStatus(cause))) {
      comments.value = [];
      nextCursor.value = null;
      totals.value = {};
      lists.invalidate("comments");
    }
    loadError.value = true;
  } finally {
    if (sequence === loadSequence) loading.value = false;
  }
}

async function openReply(id: string | null) {
  if (busy.value || (replyId.value !== id && !(await confirmLeavingPost()))) return;
  if (replyId.value !== id) replyText.value = "";
  replyId.value = id;
}

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(
    /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : value + "Z",
  );
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

async function reloadAfterChange() {
  lists.invalidate("comments");
  totals.value = {};
  comments.value = [];
  nextCursor.value = null;
  await load(true);
}

async function moderateComment(id: string, status: "published" | "hidden") {
  if (busy.value) return;
  busy.value = true;
  notice.value = "";
  try {
    await request(`/api/comments/${encodeURIComponent(id)}/moderate`, {
      method: "POST",
      body: { status },
    });
    noticeType.value = "success";
    notice.value =
      status === "published" ? t("comments.approved") : t("comments.hidden");
    await reloadAfterChange();
  } catch {
    noticeType.value = "error";
    notice.value = t("comments.writeFailed");
  } finally {
    busy.value = false;
  }
}

async function sendReply(id: string) {
  if (busy.value || !replyText.value.trim()) return;
  busy.value = true;
  notice.value = "";
  try {
    await request(`/api/comments/${encodeURIComponent(id)}/reply`, {
      method: "POST",
      body: { message: replyText.value },
    });
    replyId.value = null;
    replyText.value = "";
    noticeType.value = "success";
    notice.value = t("comments.sent");
    await reloadAfterChange();
  } catch {
    noticeType.value = "error";
    notice.value = t("comments.writeFailed");
  } finally {
    busy.value = false;
  }
}

async function deleteComment() {
  if (!deleteTarget.value || busy.value) return;
  busy.value = true;
  notice.value = "";
  try {
    await request(`/api/comments/${encodeURIComponent(deleteTarget.value.id)}`, {
      method: "DELETE",
    });
    deleteTarget.value = null;
    noticeType.value = "success";
    notice.value = t("comments.deleted");
    await reloadAfterChange();
  } catch {
    noticeType.value = "error";
    notice.value = t("comments.writeFailed");
  } finally {
    busy.value = false;
  }
}

useListSignal("comments", () => loading.value || busy.value || Boolean(replyId.value || deleteTarget.value),
  () => void load(true, false));
onMounted(() => void load(true, false));
onBeforeUnmount(() => { loadSequence++; });
</script>

<style scoped>
.inbox-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.inbox-scroll::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.tree-branch {
  --tree-line: #e2e8f0;
  --tree-elbow-h: 1.5rem;
}

.dark .tree-branch {
  --tree-line: #283344;
}

.tree-avatar-connector {
  border-left: 1px solid #e2e8f0;
}

.dark .tree-avatar-connector {
  border-left-color: #283344;
}

.tree-branch--reply {
  --tree-elbow-h: 1.375rem;
}

.tree-branch::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 0;
  border-left: 1px solid var(--tree-line);
}

.tree-branch--last::before {
  display: none;
}

.tree-branch::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 1.15rem;
  height: var(--tree-elbow-h);
  border-left: 1px solid var(--tree-line);
  border-bottom: 1px solid var(--tree-line);
  border-bottom-left-radius: 0.45rem;
  pointer-events: none;
}
</style>
