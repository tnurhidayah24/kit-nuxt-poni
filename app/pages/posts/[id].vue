<template>
  <div v-if="status === 'pending'" class="mx-auto mt-16 w-full max-w-3xl space-y-6" aria-busy="true" :aria-label="$t('posts.load')">
    <div class="h-10 w-2/3 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
    <div class="space-y-3 pt-2">
      <div class="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div class="h-4 w-11/12 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div class="h-4 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div class="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div class="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  </div>
  <DataEmpty v-else-if="error && error.statusCode === 404" :title="$t('posts.missing')" />
  <AppNotification v-else-if="error" variant="error">
    {{ $t('posts.error') }}
    <button type="button" class="ml-2 underline" @click="refresh()">{{ $t('common.retry') }}</button>
  </AppNotification>
  <PostEditorExisting v-else-if="article" :article="article" />
</template>

<script lang="ts" setup>
import { useStudioFeedback } from "~/composables/useStudioFeedback";
import type { PostEditorArticle } from "#shared/types/post-detail";

definePageMeta({ layout: "default", collapseSidebar: true, key: (route) => route.path });
const route = useRoute();
const { onResponseError } = useStudioFeedback();
const articleId = String(route.params.id);
const { data: article, status, error, refresh } = useLazyFetch<PostEditorArticle>(
  `/api/posts/${encodeURIComponent(articleId)}`,
  { onResponseError, retry: 0 },
);
</script>
