<template>
  <div
    class="flex flex-nowrap items-center gap-1 whitespace-nowrap sm:shrink-0 lg:gap-1"
  >
    <template v-if="status !== 'trash' || readOnly">
      <NuxtLink
        :to="{
          path: `/posts/${articleId}`,
          query: { lang: language },
        }"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-center text-sm font-medium text-primary transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 lg:min-w-14"
      >
        {{ $t('common.edit') }}
      </NuxtLink>

      <button
        v-if="!readOnly && status === 'draft'"
        type="button"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-center text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40 lg:min-w-19"
        @click="emit('action', 'publish')"
      >
        {{ $t('common.publish') }}
      </button>

      <button
        v-else-if="!readOnly && status === 'published'"
        type="button"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-center text-sm font-medium text-amber-700 transition hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40 lg:min-w-19"
        @click="emit('action', 'unpublish')"
      >
        {{ $t('common.unpublish') }}
      </button>

      <button
        v-if="!readOnly && status === 'draft'"
        type="button"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-center text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40 lg:min-w-15"
        @click="emit('action', 'trash')"
      >
        {{ $t('common.delete') }}
      </button>
      <span
        v-else-if="!readOnly"
        class="hidden shrink-0 lg:inline-block lg:min-w-15"
        aria-hidden="true"
      />
    </template>

    <template v-else-if="!readOnly">
      <button
        type="button"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-center text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40 lg:min-w-19"
        @click="emit('action', 'restore')"
      >
        {{ $t('common.restore') }}
      </button>

      <button
        type="button"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-center text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
        @click="emit('action', 'delete')"
      >
        {{ $t('common.destroy') }}
      </button>
    </template>
  </div>
</template>

<script lang="ts" setup>
import type { PostStatus, PostActionType } from "#shared/types/post";
import type { PostLanguage } from "#shared/types/post-detail";

defineProps<{
  articleId: string;
  status: PostStatus;
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  action: [action: PostActionType];
}>();

const language = defineModel<PostLanguage>("language", {
  default: "id",
});
</script>
