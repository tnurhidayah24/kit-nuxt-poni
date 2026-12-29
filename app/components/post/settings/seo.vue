<template>
  <div>
    <!-- Slug -->
    <AppAccordion title="Slug" default-open>
      <input
        v-model="seo.slug"
        type="text"
        :placeholder="$t('editor.slugHint')"
        :disabled="slugLocked"
        class="block w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-primary outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:disabled:bg-slate-800/50"
        @input="onSlugInput"
      />

      <p class="break-all text-xs text-slate-500 dark:text-slate-400">
        {{
          slugLocked
            ? $t('editor.slugLocked')
            : seo.slug || $t('editor.slugHint')
        }}
      </p>
    </AppAccordion>

    <!-- SEO Title -->
    <AppAccordion :title="$t('editor.seoTitle')" default-open>
      <input
        v-model="seo.title"
        type="text"
        :placeholder="$t('editor.seoTitle')"
        class="block w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-primary outline-none transition focus:border-slate-400 dark:border-slate-700 dark:text-slate-200"
        @input="onSeoTitleInput"
      />

      <div class="flex items-center justify-end">
        <span
          class="text-xs"
          :class="
            countSeoTitle(seo.title) > SEO_TITLE_LIMIT
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-slate-500 dark:text-slate-400'
          "
        >
          {{ countSeoTitle(seo.title) }}/{{ SEO_TITLE_LIMIT }} {{ $t('editor.characters') }}
        </span>
      </div>
    </AppAccordion>

    <!-- SEO Description -->
    <AppAccordion :title="$t('editor.seoDescription')" default-open>
      <textarea
        v-model="seo.description"
        rows="4"
        :placeholder="$t('editor.seoHint')"
        class="block w-full resize-y rounded-lg border border-slate-200 bg-transparent p-3 text-sm text-primary outline-none transition focus:border-slate-400 dark:border-slate-700 dark:text-slate-200"
        @input="onSeoDescriptionInput"
      />

      <div class="flex items-center justify-end">
        <span
          class="text-xs"
          :class="
            countSeoTitle(seo.description) > SEO_DESCRIPTION_LIMIT
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-slate-500 dark:text-slate-400'
          "
        >
          {{ countSeoTitle(seo.description) }}/{{ SEO_DESCRIPTION_LIMIT }}
          {{ $t('editor.characters') }}
        </span>
      </div>
    </AppAccordion>

    <!-- Search Preview -->
    <AppAccordion :title="$t('editor.searchPreview')" default-open>
      <div
        class="min-w-0 space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700"
      >
        <div class="space-y-1">
          <p class="text-sm font-medium text-primary dark:text-slate-200">
            {{ $t('editor.website') }}
          </p>

          <p class="break-all text-xs text-slate-500 dark:text-slate-400">
            example.com › {{ seo.slug || $t('editor.slugHint') }}
          </p>
        </div>

        <p
          class="wrap-break-word text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]"
        >
          {{ seo.title || $t('editor.seoTitle') }}
        </p>

        <p
          class="wrap-break-word text-xs leading-relaxed text-slate-600 dark:text-slate-400"
        >
          {{ seo.description || $t('editor.seoSample') }}
        </p>
      </div>

      <p class="text-xs text-slate-400 dark:text-slate-500">
        {{ $t('editor.seoNote') }}
      </p>
    </AppAccordion>
  </div>
</template>

<script lang="ts" setup>
import type { PostTranslation } from "#shared/types/post-detail";
import {
  countSeoTitle,
  SEO_TITLE_LIMIT,
  SEO_DESCRIPTION_LIMIT,
} from "#shared/utils/post-save-metadata";

const props = defineProps<{ draftCreation?: boolean; slugLocked?: boolean }>();

const emit = defineEmits<{
  manualSeoDescriptionChange: [isManual: boolean];
}>();

const seo = defineModel<PostTranslation["seo"]>({
  required: true,
});

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

const isManualSlug = ref(
  Boolean(seo.value.slug) && seo.value.slug !== toSlug(seo.value.title),
);

function onSlugInput() {
  if (props.slugLocked) return;
  isManualSlug.value = seo.value.slug.trim().length > 0;
}

function onSeoTitleInput() {
  if (!props.draftCreation || props.slugLocked || isManualSlug.value) return;
  seo.value.slug = toSlug(seo.value.title);
}

function onSeoDescriptionInput() {
  emit("manualSeoDescriptionChange", seo.value.description.trim().length > 0);
}
</script>
