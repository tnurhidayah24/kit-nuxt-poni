<template>
  <div>
    <!-- Status -->
    <AppAccordion :title="$t('common.status')" default-open>
      <div class="space-y-3">
        <label
          v-for="option in statusOptions"
          :key="option.value"
          class="flex items-center gap-3 text-sm text-primary dark:text-slate-200"
          :class="
            option.value === 'publish' && canPublish === false
              ? 'cursor-not-allowed opacity-50'
              : 'cursor-pointer'
          "
        >
          <input
            v-model="translation.status"
            type="radio"
            :name="statusInputName"
            :value="option.value"
            :disabled="option.value === 'publish' && canPublish === false"
            class="h-4 w-4 accent-slate-600 dark:accent-slate-300"
          />

          <span>{{ option.label }}</span>
        </label>

        <p
          v-if="canPublish === false && publishDisabledReason"
          class="text-xs leading-relaxed text-amber-700 dark:text-amber-400"
        >
          {{ publishDisabledReason }}
        </p>
      </div>
    </AppAccordion>

    <!-- Featured Image -->
    <AppAccordion :title="$t('editor.featured')">
      <PostSettingsFeaturedImage
        :key="translation.language"
        v-model="translation.thumbnail"
      />
    </AppAccordion>

    <!-- Description -->
    <AppAccordion :title="$t('editor.description')">
      <textarea
        v-model="translation.description"
        rows="4"
        :aria-label="$t('editor.articleDescription')"
        :placeholder="$t('editor.hint')"
        class="block w-full resize-y rounded-lg border border-slate-200 bg-transparent p-3 text-sm text-primary outline-none transition focus:border-slate-400 dark:border-slate-700 dark:text-slate-200"
        @input="onDescriptionInput"
      />

      <p class="text-right text-xs text-slate-500 dark:text-slate-400">
        {{ translation.description.length }} {{ $t('editor.characters') }}
      </p>
    </AppAccordion>

    <!-- Categories -->
    <AppAccordion :title="$t('categories.title')">
      <PostSettingsCategories v-model="translation.categories" />
    </AppAccordion>

    <!-- Layout -->
    <AppAccordion :title="$t('editor.layout')">
      <AppLayoutSelector v-model="translation.layout" />
    </AppAccordion>

    <!-- Publication Date -->
    <AppAccordion :title="$t('editor.publication')">
      <AppDatetimePicker
        :key="translation.language"
        v-model="translation.published_at"
        :allow-clear="!publishedAtLocked"
      />
    </AppAccordion>
  </div>
</template>

<script lang="ts" setup>
import PostSettingsCategories from "./categories.vue";
import PostSettingsFeaturedImage from "./featured-image.vue";

import type { PostTranslation } from "#shared/types/post-detail";
import {
  SEO_DESCRIPTION_LIMIT,
  truncateAtWordBoundary,
} from "#shared/utils/post-save-metadata";

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    draftCreation?: boolean;
    canPublish?: boolean;
    publishDisabledReason?: string;
    manualSeoDescription?: boolean;
    publishedAtLocked?: boolean;
  }>(),
  {
    canPublish: true,
    publishDisabledReason: "",
    manualSeoDescription: false,
    publishedAtLocked: false,
  },
);

const translation = defineModel<PostTranslation>({
  required: true,
});

const statusInputName = useId();

const statusOptions = computed<{
  label: string;
  value: PostTranslation["status"];
}[]>(() => [
  { label: t("common.draft"), value: "draft" },
  { label: t("common.published"), value: "publish" },
]);

watch(
  () => translation.value.status,
  (nextStatus) => {
    if (nextStatus === "publish") {
      if (!translation.value.published_at) {
        const now = new Date();
        now.setSeconds(0, 0);
        translation.value.published_at = now.toISOString();
      }
      return;
    }

    if (!props.publishedAtLocked && translation.value.published_at !== null) {
      translation.value.published_at = null;
    }
  },
);

watch(
  () => translation.value.published_at,
  (nextPublishedAt) => {
    if (
      !nextPublishedAt &&
      !props.publishedAtLocked &&
      translation.value.status === "publish"
    ) {
      translation.value.status = "draft";
    }
  },
);

function onDescriptionInput() {
  if (props.manualSeoDescription) return;
  translation.value.seo.description = truncateAtWordBoundary(
    translation.value.description,
    SEO_DESCRIPTION_LIMIT,
  );
}
</script>
