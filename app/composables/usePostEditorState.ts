import type {
  PostEditorArticle,
  PostLanguage,
  PostTranslation,
} from "#shared/types/post-detail";
import {
  SEO_TITLE_LIMIT,
  truncateAtWordBoundary,
  type EditablePostMetadata,
} from "#shared/utils/post-save-metadata";

export type EditorMode = "visual" | "markdown";
export type TranslationEditorState = PostTranslation & {
  contentVisual: string;
  contentMarkdown: string;
};
export type ContentPair = Record<EditorMode, string>;

function toAutoSeoTitle(value: string): string {
  return truncateAtWordBoundary(value, SEO_TITLE_LIMIT);
}

function toAutoSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

export function usePostEditorState(
  article: PostEditorArticle,
  options: { creating: boolean },
) {
  const route = useRoute();
  const router = useRouter();

  const availableTranslations = {
    id: article.translations.id !== null,
    en: article.translations.en !== null,
  };

  const languageOptions = [
    { label: "ID", value: "id" },
    { label: "EN", value: "en" },
  ] satisfies { label: string; value: PostLanguage }[];

  const activeLanguage = computed<PostLanguage>(() => {
    return route.query.lang === "en" ? "en" : "id";
  });

  const editorMode = ref<EditorMode>("visual");
  const isEditorReady = ref(false);

  function createTranslationState(
    translation: PostTranslation | null,
    language: PostLanguage,
  ): TranslationEditorState {
    const empty: PostTranslation = {
      article_id: article.id,
      language,
      translation_key: article.translationKey,
      layout: 0,
      status: "draft",
      published_at: null,
      thumbnail: null,
      title: "",
      description: "",
      readingTime: 0,
      post_modified: "",
      categories: [],
      seo: { title: "", description: "", slug: "" },
      content: "",
    };
    const value = structuredClone(translation ?? empty);
    value.title ??= "";
    value.description ??= "";
    value.categories ??= [];
    value.seo = {
      ...value.seo,
      title: value.seo?.title ?? "",
      description: value.seo?.description ?? "",
      slug: value.seo?.slug ?? "",
    };
    return { ...value, contentVisual: "", contentMarkdown: value.content };
  }

  const translations = reactive<Record<PostLanguage, TranslationEditorState>>({
    id: createTranslationState(article.translations.id, "id"),
    en: createTranslationState(article.translations.en, "en"),
  });

  const activeTranslation = computed(() => translations[activeLanguage.value]);

  if (options.creating) {
    for (const lang of ["id", "en"] as const) {
      watch(
        () => translations[lang].title,
        (nextTitle, prevTitle = "") => {
          if (!isEditorReady.value) return;
          const seo = translations[lang].seo;
          const prevAutoTitle = toAutoSeoTitle(prevTitle);
          const seoTitleWasAuto =
            seo.title.trim().length === 0 || seo.title === prevAutoTitle;
          const prevAutoSlug = toAutoSlug(prevAutoTitle || prevTitle);
          const slugWasAuto =
            seo.slug.trim().length === 0 || seo.slug === prevAutoSlug;

          if (seoTitleWasAuto) {
            seo.title = toAutoSeoTitle(nextTitle);
          }
          if (slugWasAuto) {
            seo.slug = toAutoSlug(seo.title || nextTitle);
          }
        },
      );
    }
  }

  let isSyncingShared = false;
  function syncSharedFields(from: PostLanguage) {
    if (!isEditorReady.value || isSyncingShared) return;
    isSyncingShared = true;
    try {
      const source = translations[from];
      const target = translations[from === "id" ? "en" : "id"];

      if (target.status !== source.status) target.status = source.status;
      if (target.layout !== source.layout) target.layout = source.layout;
      if (target.published_at !== source.published_at) {
        target.published_at = source.published_at;
      }
      if (
        JSON.stringify(target.categories) !== JSON.stringify(source.categories)
      ) {
        target.categories = [...source.categories];
      }
      if (
        JSON.stringify(target.thumbnail) !== JSON.stringify(source.thumbnail)
      ) {
        target.thumbnail = source.thumbnail ? { ...source.thumbnail } : null;
      }
    } finally {
      isSyncingShared = false;
    }
  }

  watch(
    () => [
      translations.id.status,
      translations.id.layout,
      translations.id.published_at,
      JSON.stringify(translations.id.categories),
      JSON.stringify(translations.id.thumbnail),
    ],
    () => syncSharedFields("id"),
    { flush: "sync" },
  );

  watch(
    () => [
      translations.en.status,
      translations.en.layout,
      translations.en.published_at,
      JSON.stringify(translations.en.categories),
      JSON.stringify(translations.en.thumbnail),
    ],
    () => syncSharedFields("en"),
    { flush: "sync" },
  );

  const isPreviewOpen = ref(false);
  const previewLanguage = ref<PostLanguage>("id");
  const previewLanguages = languageOptions.filter(
    (option) => availableTranslations[option.value],
  );

  const contentSource = reactive<Record<PostLanguage, EditorMode>>({
    id: "markdown",
    en: "markdown",
  });

  const originalContent: Record<PostLanguage, ContentPair> = {
    id: { visual: "", markdown: translations.id.contentMarkdown },
    en: { visual: "", markdown: translations.en.contentMarkdown },
  };

  const needsSync: Record<PostLanguage, boolean> = { id: false, en: false };

  function contentField(mode: EditorMode) {
    return mode === "visual" ? "contentVisual" : "contentMarkdown";
  }

  function updateContent(
    language: PostLanguage,
    mode: EditorMode,
    value: string | undefined,
    isSaving: boolean,
  ) {
    if (!isEditorReady.value || isSaving || value === undefined) return;
    const translation = translations[language];
    const field = contentField(mode);
    if (translation[field] === value) return;
    translation[field] = value;
    contentSource[language] = mode;
    needsSync[language] = true;
  }

  function getContentSnapshot(language: PostLanguage) {
    const mode = contentSource[language];
    const value = translations[language][contentField(mode)];
    const original = originalContent[language];
    if (value === original[mode]) {
      return { mode: "markdown" as const, value: original.markdown };
    }
    return { mode, value };
  }

  function getTranslationSnapshot(language: PostLanguage) {
    const translation = translations[language];
    return {
      title: translation.title,
      description: translation.description,
      status: translation.status,
      layout: translation.layout,
      published_at: translation.published_at,
      categories: [...translation.categories],
      thumbnail:
        translation.thumbnail === null
          ? null
          : {
              alt: translation.thumbnail.alt,
              url: translation.thumbnail.url,
              photographer: translation.thumbnail.photographer,
              photographer_url: translation.thumbnail.photographer_url,
              source_url: translation.thumbnail.source_url,
            },
      seo: {
        title: translation.seo.title,
        description: translation.seo.description,
        slug: translation.seo.slug,
      },
      content: getContentSnapshot(language),
    };
  }

  function editableMetadataSnapshot(): Record<
    PostLanguage,
    EditablePostMetadata
  > {
    function snapshot(language: PostLanguage): EditablePostMetadata {
      const {
        layout,
        status,
        published_at,
        title,
        description,
        categories,
        thumbnail,
        seo,
      } = getTranslationSnapshot(language);
      return {
        layout,
        status: status === "publish" ? "publish" : "draft",
        publishedAt: published_at,
        seoSlug: seo.slug.trim(),
        title: title.trim(),
        description: description.trim(),
        categories: categories.map((c) => c.trim()).filter(Boolean),
        thumbnail,
        seoTitle: seo.title.trim(),
        seoDescription: seo.description.trim(),
      };
    }
    return { id: snapshot("id"), en: snapshot("en") };
  }

  function syncTranslationContent(
    language: PostLanguage,
    targetMode: EditorMode,
  ) {
    const sourceMode = contentSource[language];
    if (!needsSync[language] || sourceMode === targetMode) return;
    const translation = translations[language];
    const source = translation[contentField(sourceMode)];
    const original = originalContent[language];
    translation[contentField(targetMode)] =
      source === original[sourceMode] ? original[targetMode] : source;
    needsSync[language] = false;
  }

  watch(
    activeLanguage,
    (language) => {
      if (!isEditorReady.value) return;
      syncTranslationContent(language, editorMode.value);
    },
    { flush: "sync" },
  );

  function switchLanguage(language: string, isSaving: boolean) {
    if (isSaving) return;
    if (language !== "id" && language !== "en") return;
    if (language === activeLanguage.value) return;
    return router.replace({ query: { ...route.query, lang: language } });
  }

  function switchEditorMode(isSaving: boolean) {
    if (!isEditorReady.value || isSaving) return;
    const nextMode = editorMode.value === "visual" ? "markdown" : "visual";
    syncTranslationContent(activeLanguage.value, nextMode);
    editorMode.value = nextMode;
  }

  function openPreview(isSaving: boolean) {
    if (
      !isEditorReady.value ||
      isSaving ||
      !availableTranslations[activeLanguage.value]
    ) {
      return;
    }
    previewLanguage.value = activeLanguage.value;
    isPreviewOpen.value = true;
  }

  const previewArticle = computed(() => {
    const language = previewLanguage.value;
    if (!isPreviewOpen.value || !availableTranslations[language]) return null;
    const translation = translations[language];
    const source = getContentSnapshot(language);
    return {
      title: translation.title,
      description: translation.description,
      thumbnail: translation.thumbnail,
      categories: translation.categories,
      layout: translation.layout,
      seo: translation.seo,
      markdown: source.value,
    };
  });

  function initVisualContent() {
    isEditorReady.value = true;
  }

  return {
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
  };
}
