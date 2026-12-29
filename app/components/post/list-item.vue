<template>
  <article
    :id="post.id"
    class="flex min-w-0 flex-col gap-3 border-b border-slate-200 py-4 transition-colors dark:border-slate-800/80 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-5 xl:grid xl:items-center xl:gap-4"
    :class="[
      readOnly
        ? 'xl:grid-cols-[minmax(0,1fr)_8rem_8rem_8.5rem_13rem]'
        : 'xl:grid-cols-[2rem_minmax(0,1fr)_8rem_8rem_8.5rem_13rem]',
      selected
        ? 'bg-slate-50/90 dark:bg-white/4'
        : 'hover:bg-slate-50/80 dark:hover:bg-white/2',
    ]"
  >
    <!-- Checkbox (desktop xl grid column) -->
    <div
      v-if="!readOnly"
      class="hidden shrink-0 items-center lg:flex xl:justify-center"
    >
      <AppCheckbox
        :checked="selected"
        :aria-label="$t('posts.select', { title: displayedPost.title })"
        @change="emit('toggle-select', post.id)"
      />
    </div>

    <!-- Artikel (mobile: inline checkbox + thumbnail + text) -->
    <div class="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
      <div v-if="!readOnly" class="shrink-0 pt-1 lg:hidden">
        <AppCheckbox
          :checked="selected"
          :aria-label="$t('posts.select', { title: displayedPost.title })"
          @change="emit('toggle-select', post.id)"
        />
      </div>

      <NuxtLink
        :to="editLink"
        class="hidden aspect-16/10 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition hover:opacity-90 dark:border-slate-800 dark:bg-slate-800/70 sm:flex sm:w-32 sm:items-center sm:justify-center"
      >
        <img
          v-if="displayedPost.thumbnailUrl"
          :src="displayedPost.thumbnailUrl"
          :alt="displayedPost.title || $t('posts.thumbnail')"
          loading="lazy"
          decoding="async"
          class="h-full w-full object-cover"
        />
        <SvgIconImageOff
          v-else
          class="size-5 text-slate-400 dark:text-slate-500"
          aria-hidden="true"
        />
      </NuxtLink>

      <div class="min-w-0 flex-1">
        <NuxtLink
          :to="editLink"
          class="block truncate text-[15px] font-semibold leading-snug tracking-[-0.01em] text-slate-900 transition-colors hover:text-primary dark:text-white dark:hover:text-slate-200"
        >
          {{ displayedPost.title }}
        </NuxtLink>
          <div class="mt-1 flex items-center gap-2 text-xs">
            <span v-for="lang in languages" :key="lang" :title="qualityLabel(lang)"
              :class="complete(lang) ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'">
              {{ lang.toUpperCase() }} {{ complete(lang) ? '✓' : '–' }}
            </span>
            <NuxtLink :to="{ ...editLink, query: { ...editLink.query, preview: '1' } }" class="hover:underline">{{ $t('common.preview') }}</NuxtLink>
          </div>
        <p
          class="mt-1 line-clamp-1 text-[13px] leading-5 text-slate-600 dark:text-slate-400"
        >
          {{ displayedPost.description }}
        </p>
        <div
          class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-500"
        >
          <span v-if="displayedPost.category" class="truncate">
            {{ displayedPost.category }}
          </span>
          <span
            v-if="displayedPost.category"
            aria-hidden="true"
            class="xl:hidden"
          >
            ·
          </span>
          <span class="tabular-nums xl:hidden">
            {{ formattedDate }}
          </span>
        </div>
      </div>
    </div>

    <!-- Mobile combined footer row: badges + actions; desktop xl keeps separate columns -->
    <div
      class="flex flex-wrap items-center justify-between gap-2 pl-7 lg:contents lg:pl-0"
    >
      <div class="flex min-w-0 max-w-full items-center gap-1.5 text-sm text-slate-700 dark:text-slate-200">
        <span class="text-xs text-slate-500 xl:hidden">{{ $t('posts.author') }}</span>
        <span class="truncate" :title="post.authorName || undefined">
          {{ post.authorName || $t('posts.unknownAuthor') }}
        </span>
        <AppBadge v-if="post.authorIsAi" variant="accent">AI</AppBadge>
      </div>
      <!-- Status -->
      <div class="flex min-w-0 flex-wrap items-center gap-1.5">
        <AppBadge v-if="displayedPost.status === 'published'" variant="success">
          {{ $t('common.published') }}
        </AppBadge>
        <AppBadge
          v-else-if="displayedPost.status === 'draft'"
          variant="warning"
        >
          {{ $t('common.draft') }}
        </AppBadge>
        <AppBadge v-else-if="displayedPost.status === 'trash'" variant="muted">
          {{ $t('common.trashed') }}
        </AppBadge>

        <AppBadge v-if="displayedPost.isAiGenerated && !post.authorIsAi" variant="accent">
          {{ $t('posts.ai') }}
        </AppBadge>

        <AppBadge v-if="!displayedPost.hasThumbnail" variant="danger">
          {{ $t('common.noImage') }}
        </AppBadge>
      </div>

      <!-- Diubah (desktop xl column only) -->
      <div class="hidden min-w-0 leading-5 tabular-nums xl:block">
        <p class="text-[13px] font-medium text-slate-700 dark:text-slate-200">
          {{ formattedDate }}
        </p>
        <p
          v-if="formattedTime"
          class="mt-0.5 text-xs text-slate-400 dark:text-slate-500"
        >
          {{ formattedTime }}
        </p>
      </div>

      <!-- Aksi -->
      <div class="flex min-w-0 shrink-0 items-center xl:justify-start">
        <PostAction
          v-if="readOnly"
          :article-id="post.id"
          :status="displayedPost.status"
          :language="selectedLanguage"
          read-only
        />
        <PostAction
          v-else
          :article-id="post.id"
          :status="displayedPost.status"
          :language="selectedLanguage"
          @action="handleAction"
        />
      </div>
    </div>
  </article>
</template>

<script lang="ts" setup>
import type { PostListData, PostActionType } from "#shared/types/post";
import type { PostLanguage } from "#shared/types/post-detail";

const props = withDefaults(
  defineProps<{
    post: PostListData;
    selected?: boolean;
    readOnly?: boolean;
    previewLanguage?: PostLanguage;
  }>(),
  {
    selected: false,
    previewLanguage: "id",
  },
);

const emit = defineEmits<{
  action: [id: string, action: PostActionType];
  "toggle-select": [id: string];
}>();

const languages = ["id", "en"] as const;
const { t: translateLabel } = useI18n();
function complete(lang: PostLanguage) {
  const tr = props.post.translations?.[lang];
  return tr?.translated && tr.seoReady;
}
function qualityLabel(lang: PostLanguage) {
  const tr = props.post.translations?.[lang];
  return translateLabel(!tr?.translated ? "editorial.translation" : !tr.seoReady ? "editorial.seo" : "editorial.complete");
}
const availableLanguages = computed<PostLanguage[]>(() => {
  const keys = Object.keys(props.post.translations ?? {}) as PostLanguage[];
  return keys.length > 0 ? keys : ["id"];
});

const defaultLanguage = computed<PostLanguage>(() =>
  availableLanguages.value.includes("id")
    ? "id"
    : (availableLanguages.value[0] ?? "id"),
);

const selectedLanguage = computed<PostLanguage>(() =>
  props.post.translations?.[props.previewLanguage]
    ? props.previewLanguage
    : defaultLanguage.value,
);

const displayedPost = computed(
  () => ({ ...props.post, ...props.post.translations?.[selectedLanguage.value] }),
);

const editLink = computed(() => ({
  path: `/posts/${props.post.id}`,
  query: { lang: selectedLanguage.value },
}));

const { formatDate, formatTime } = useStudioDate();
const modifiedParts = computed(() => {
  const iso = displayedPost.value.modifiedAtIso;
  if (iso) return { date: formatDate(iso), time: formatTime(iso) };

  const cleaned = displayedPost.value.modifiedAt.replace(
    /^Terakhir diperbarui:\s*/i,
    "",
  );
  const [date, time] = cleaned.split(/\s+pukul\s+/i);
  return {
    date: date?.trim() || cleaned,
    time: time?.trim() || "",
  };
});

const formattedDate = computed(() => modifiedParts.value.date);
const formattedTime = computed(() => modifiedParts.value.time);

function handleAction(action: PostActionType) {
  emit("action", props.post.id, action);
}
</script>
