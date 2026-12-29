<template>
  <div class="lg:flex lg:justify-between gap-x-5">
    <AppTitlePage>
      <template #notification> </template>
    </AppTitlePage>

    <div
      class="flex flex-wrap lg:justify-center justify-end items-center gap-x-2.5 gap-y-2.5"
    >
      <!-- Reusable searchable language selector -->
      <AppSelectSearch
        :model-value="activeLanguage"
        :options="languageSelectOptions"
        :placeholder="$t('common.language')"
        :search-placeholder="$t('common.searchLanguage')"
        :empty-text="$t('common.noLanguage')"
        :aria-label="$t('editor.language', { language: activeLanguageLabel })"
        :trigger-text="activeLanguage.toUpperCase()"
        :disabled="isSaving"
        button-class="rounded-lg"
        menu-class="w-52"
        @update:model-value="switchLanguage($event, isSaving)"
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

      <AppSegmentControl
        :model-value="teksaraPreset"
        :options="teksaraPresetOptions"
        @update:model-value="setTeksaraPreset"
      />

      <span
        v-if="isDirty"
        role="status"
        class="text-xs font-medium text-amber-700 dark:text-amber-400"
      >
        {{ $t("editor.unsaved") }}
      </span>

      <AppButtonSecondary
        type="button"
        :disabled="
          !isEditorReady || isSaving || !availableTranslations[activeLanguage]
        "
        @click="openPreview(isSaving)"
      >
        {{ $t("common.preview") }}
      </AppButtonSecondary>

      <button
        type="button"
        :disabled="isSaving || !isEditorReady"
        class="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        @click="saveArticle"
      >
        {{
          isSaving
            ? $t("editor.saving")
            : creating
              ? translations.id.status === "publish"
                ? $t("common.publish")
                : $t("editor.draft")
              : $t("common.save")
        }}
      </button>

      <button
        type="button"
        class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition hover:bg-slate-100 dark:hover:bg-slate-800"
        :class="isSettingsOpen ? 'bg-slate-100 dark:bg-slate-800' : ''"
        :aria-expanded="isSettingsOpen"
        :aria-label="$t('editor.settings')"
        :disabled="isSaving"
        @click="isSettingsOpen = !isSettingsOpen"
      >
        <SvgIconSetting class="h-5 w-5 text-primary dark:text-slate-200" />
      </button>
    </div>
  </div>

  <div class="mt-3 text-sm" aria-live="polite">
    <p v-if="recovery.remoteError" class="text-amber-700 dark:text-amber-300">{{ $t("workflow.syncError") }}</p>
    <p v-if="recovery.alternate">{{ $t("workflow.copies") }}
      <button type="button" class="underline" @click="recovery.chooseServer">{{ $t("workflow.server") }}</button>
    </p>
    <p v-if="recovery.failed">{{ $t("editorial.storageFailed") }}</p>
    <template v-if="recovery.copy">
      <p>{{ $t("editorial.found") }}</p>
      <button v-if="recovery.copy.version === editorVersion && !isDirty" class="mr-3 underline" type="button" :disabled="isSaving" @click="recovery.recover">{{ $t("editorial.restore") }}</button>
      <details v-else>
        <summary class="cursor-pointer">{{ $t("editorial.stale") }}</summary>
        <pre class="max-h-64 overflow-auto whitespace-pre-wrap">{{ JSON.stringify(recovery.copy.value, null, 2) }}</pre>
      </details>
      <button class="underline" type="button" @click="recovery.discard">{{ $t("editorial.discard") }}</button>
    </template>
    <p v-else-if="recovery.stored && isDirty">{{ $t(recovery.synced ? "workflow.synced" : "editorial.stored") }}</p>
  </div>

  <p v-if="versionConflict" role="alert"
    class="my-3 rounded-xl border border-amber-400 p-3 text-sm text-amber-900 dark:text-amber-200">
    {{ $t("save.conflict") }}
  </p>
  <ClientOnly>
    <LazyPostPreview v-if="isPreviewOpen"
      v-model="isPreviewOpen"
      v-model:language="previewLanguage"
      :languages="previewLanguages"
      :article="previewArticle"
    />
  </ClientOnly>

  <p v-if="!creating && (!versions.id || !versions.en)" class="mt-4 text-sm text-amber-700 dark:text-amber-300">
    {{ $t('workflow.missing') }}
    <button v-for="lang in missingLanguages" :key="lang" type="button" class="ml-2 underline" :disabled="isSaving" @click="switchLanguage(lang, isSaving)">
      + {{ lang.toUpperCase() }}
    </button>
  </p>
  <AppInformation v-if="!availableTranslations[activeLanguage]" class="mt-5">
    {{ $t("editor.unavailable") }}
  </AppInformation>
  <div v-else class="mt-8 flex items-start gap-6">
    <!-- Editor Area -->
    <div class="min-w-0 flex-1">
      <div class="mx-auto w-full min-w-0 max-w-3xl space-y-7 sm:space-y-8">
        <AppInputHeading
          v-model="activeTranslation.title"
          :label="$t('editor.title')"
          :placeholder="$t('editor.title')"
          :disabled="isSaving"
        />

        <PostEditorTeksara
          v-if="isEditorReady"
          :key="`${articleId}-${activeLanguage}-teksara-${recoveryKey}`"
          :model-value="activeTranslation.contentMarkdown"
          :preset="teksaraPreset"
          :disabled="isSaving"
          :placeholder="$t('editor.body')"
          @update:model-value="contentHandlers[activeLanguage].markdown"
        />

        <section
          v-if="!creating"
          class="mt-12 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#181d23]"
        >
          <dl class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div class="min-w-0">
              <dt class="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {{ $t("posts.author") }}
              </dt>
              <dd class="mt-1 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                {{ article.authorName || $t("posts.unknownAuthor") }}
              </dd>
            </div>
            <div class="min-w-0">
              <dt class="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {{ $t("posts.lastEditor") }}
              </dt>
              <dd class="mt-1 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                {{ lastEditorName || $t("posts.unknownAuthor") }}
              </dd>
            </div>
            <div v-if="article.createdAt" class="min-w-0">
              <dt class="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {{ $t("posts.createdOn") }}
              </dt>
              <dd class="mt-1 truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                {{ formatDate(article.createdAt) }}
              </dd>
            </div>
            <div v-if="modifiedAt" class="min-w-0">
              <dt class="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {{ $t("posts.modifiedOn") }}
              </dt>
              <dd class="mt-1 truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                {{ formatDate(modifiedAt) }} · {{ formatTime(modifiedAt) }}
              </dd>
            </div>
          </dl>

          <div class="mt-5 space-y-2.5 border-t border-slate-200/80 pt-5 dark:border-slate-700/70">
            <RevisionHistory
              :key="editorVersion"
              :id="articleId"
              :current="currentRevision"
              :locked="isSaving || !!recovery.copy"
              @restore="restoreRevision"
            />
            <ActivityLog :key="'activity-' + editorVersion" :id="articleId" />
          </div>
        </section>
      </div>
    </div>

    <div class="relative mt-5">
      <PostSettingsBase
        v-if="isSettingsOpen && !isSaving"
        :draft-creation="creating"
        :translation="activeTranslation"
        :can-publish="canPublish"
        :publish-disabled-reason="publishDisabledReason"
        :published-at-locked="isPublishedAtLocked"
        :slug-locked="isPublishedAtLocked && !!versions[activeLanguage]"
        @close="isSettingsOpen = false"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Revision } from "#shared/utils/editor-history";
import ActivityLog from "./activity-log.vue";
import RevisionHistory from "./revisions.vue";
import { useEditorRecovery } from "~/composables/useEditorRecovery";
const previousList = useState<{ url: string; y: number } | null>(
  "studio:return",
  () => null,
);
const localePath = useLocalePath();
import PostSettingsBase from "../../components/post/settings/base.vue";
import type { PostEditorArticle } from "#shared/types/post-detail";

const props = defineProps<{ article: PostEditorArticle; creating?: boolean }>();

const route = useRoute();
const articleId = props.article.id;
const creating = props.creating === true;
const isSettingsOpen = ref(false);
const teksaraPreset = ref<"cms" | "markdown">("cms");

const { formatDate, formatTime } = useStudioDate();
const { locales } = useI18n();
function getLanguageFullName(code: string, fallback: string) {
  return locales.value.find((item) => item.code === code)?.name || fallback;
}

const {
  availableTranslations,
  languageOptions,
  activeLanguage,
  editorMode,
  isEditorReady,
  translations,
  activeTranslation,
  originalContent,
  isPreviewOpen,
  previewLanguage,
  previewLanguages,
  previewArticle,
  updateContent,
  getContentSnapshot,
  getTranslationSnapshot,
  editableMetadataSnapshot,
  syncTranslationContent,
  switchLanguage,
  switchEditorMode,
  openPreview,
  initVisualContent,
} = usePostEditorState(props.article, { creating });

const activeLanguageLabel = computed(() =>
  getLanguageFullName(activeLanguage.value, activeLanguage.value.toUpperCase()),
);

const languageSelectOptions = computed(() =>
  languageOptions.map((option) => ({
    value: option.value,
    label: getLanguageFullName(option.value, option.label),
    badge: option.value,
    disabled: !availableTranslations[option.value] || isSaving.value,
  })),
);

const teksaraPresetOptions = computed(() => {
  const disabled =
    !isEditorReady.value ||
    isSaving.value ||
    !availableTranslations[activeLanguage.value];
  return [
    { label: "Visual", value: "cms", disabled },
    { label: "Markdown", value: "markdown", disabled },
  ];
});

function setTeksaraPreset(value: string) {
  if (isSaving.value) return;
  if (value === "cms" || value === "markdown") {
    teksaraPreset.value = value;
  }
}

const { canPublish, publishDisabledReason, isDirty, captureSnapshot } =
  usePostEditorGuard({
    translations,
    getContentSnapshot,
    getTranslationSnapshot,
    editorPath: route.path,
  });

const restoredRevision = ref<string>();
const {
  editorVersion,
  lastEditorName,
  modifiedAt,
  isSaving,
  isPublishedAtLocked,
  versions,
  initSaveBaseline,
  saveArticle,
} = usePostEditorSave({
  restoredRevision,
  article: props.article,
  creating,
  activeLanguage,
  isEditorReady,
  isSettingsOpen,
  translations,
  availableTranslations,
  originalContent,
  canPublish,
  publishDisabledReason,
  syncTranslationContent,
  getTranslationSnapshot,
  editableMetadataSnapshot,
  captureSnapshot,
});

const versionConflict = useArticleVersion(articleId, editorVersion, isSaving, creating);

const missingLanguages = computed(() => (["id", "en"] as const).filter(lang => !versions[lang]));
const recoveryKey = ref(0);
const recovery = reactive(useEditorRecovery({
  id: creating ? "new" : articleId,
  viewerId: props.article.viewerId,
  dirty: isDirty,
  version: editorVersion,
  snapshot: () => ({ revision: restoredRevision.value, id: getTranslationSnapshot("id"), en: getTranslationSnapshot("en") }),
  restore: snapshot => {
    restoredRevision.value = snapshot.revision;
    for (const lang of ["id", "en"] as const) {
      const { title, description, status, layout, published_at, categories, thumbnail, seo, content } = snapshot[lang];
      Object.assign(translations[lang], { title, description, status, layout, published_at, categories, thumbnail, seo });
      updateContent(lang, "markdown", content.value, false);
    }
    recoveryKey.value++;
  },
}));

const currentRevision = computed<Revision>(() => ({
  layout: translations.id.layout === 1 ? "right" : translations.id.layout === 2 ? "left" : "default",
  categories: translations.id.categories,
  thumbnail: translations.id.thumbnail,
  translations: (["id", "en"] as const).map(language => {
    const tr = translations[language];
    return { language, title: tr.title, description: tr.description, body: tr.contentMarkdown,
      slug: tr.seo.slug, seoTitle: tr.seo.title, seoDescription: tr.seo.description };
  }),
}));

function restoreRevision(snapshot: Revision, revision: string) {
  if (isSaving.value || recovery.copy) return;
  restoredRevision.value = revision;
  // Keep the current publication state, author and permanent URLs.
  for (const lang of ["id", "en"] as const) {
    const prior = snapshot.translations.find(item => item.language === lang);
    const tr = translations[lang];
    tr.layout = snapshot.layout === "right" ? 1 : snapshot.layout === "left" ? 2 : 3;
    tr.categories = [...(snapshot.categories ?? [])];
    tr.thumbnail = snapshot.thumbnail?.url ? {
      url: snapshot.thumbnail.url, alt: snapshot.thumbnail.alt ?? "", photographer: snapshot.thumbnail.photographer ?? "",
      photographer_url: snapshot.thumbnail.photographer_url ?? "", source_url: snapshot.thumbnail.source_url ?? "",
    } : null;
    if (!prior) continue;
    tr.title = prior.title;
    tr.description = prior.description;
    tr.seo = { title: prior.seoTitle, description: prior.seoDescription, slug: tr.seo.slug || prior.slug };
    updateContent(lang, "markdown", prior.body, false);
  }
  recoveryKey.value++;
}

const contentHandlers = {
  id: {
    visual: (value: string | undefined) =>
      updateContent("id", "visual", value, isSaving.value),
    markdown: (value: string | undefined) =>
      updateContent("id", "markdown", value, isSaving.value),
  },
  en: {
    visual: (value: string | undefined) =>
      updateContent("en", "visual", value, isSaving.value),
    markdown: (value: string | undefined) =>
      updateContent("en", "markdown", value, isSaving.value),
  },
};

onMounted(() => {
  initVisualContent();
  captureSnapshot();
  initSaveBaseline();
  if (route.query.preview === "1") openPreview(false);
});
const { writing } = useUnsavedPostChanges();
watch(
  isSaving,
  (saving) => {
    writing.value = saving;
  },
  { flush: "sync" },
);
onBeforeUnmount(() => {
  if (isSaving.value) writing.value = false;
});
</script>
