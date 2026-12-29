import { useStudioFeedback } from "./useStudioFeedback";
import { useStudioLists } from "~/stores/studioLists";
import type { Ref } from "vue";
import type {
  PostEditorArticle,
  PostLanguage,
} from "#shared/types/post-detail";
import { parseDraftCreateInput } from "#shared/utils/post-create-draft";
import {
  diffPostMetadata,
  parsePostMetadataChanges,
  SEO_DESCRIPTION_LIMIT,
  SEO_TITLE_LIMIT,
  type EditablePostMetadata,
} from "#shared/utils/post-save-metadata";
import type {
  ContentPair,
  EditorMode,
  TranslationEditorState,
} from "./usePostEditorState";

export function usePostEditorSave(params: {
  article: PostEditorArticle;
  restoredRevision: Ref<string | undefined>;
  creating: boolean;
  activeLanguage: Ref<PostLanguage>;
  isEditorReady: Ref<boolean>;
  isSettingsOpen: Ref<boolean>;
  translations: Record<PostLanguage, TranslationEditorState>;
  availableTranslations: Record<PostLanguage, boolean>;
  originalContent: Record<PostLanguage, ContentPair>;
  canPublish: Ref<boolean>;
  publishDisabledReason: Ref<string>;
  syncTranslationContent: (
    language: PostLanguage,
    targetMode: EditorMode,
  ) => void;
  getTranslationSnapshot: (language: PostLanguage) => unknown;
  editableMetadataSnapshot: () => Record<PostLanguage, EditablePostMetadata>;
  captureSnapshot: () => void;
}) {
  const { request, notify } = useStudioFeedback();
  const { writing } = useUnsavedPostChanges();
  const lists = useStudioLists();
  const { t } = useI18n();
  const fieldKeys: Record<string, string> = {
    "isi artikel": "editor.fieldBody",
    "deskripsi": "editor.fieldDesc",
    "kategori": "categories.item",
    "SEO slug": "editor.slug",
    "SEO title": "editor.seoTitle",
    "SEO description": "editor.seoDescription",
  };
  const route = useRoute();
  const router = useRouter();

  const isSaving = ref(false);
  const showSaveNotice = (variant: "success" | "error", message: string) =>
    notify(message, variant);

  const editorVersion = ref(params.article.editorVersion);
  const lastEditorName = ref(params.article.lastEditorName);
  const modifiedAt = ref(params.article.modifiedAt);
  let creationId: string | undefined;
  const versions = reactive({
    id: params.article.versions?.id ?? null,
    en: params.article.versions?.en ?? null,
  });

  let initialEditableMetadata:
    | Record<PostLanguage, EditablePostMetadata>
    | undefined;

  const persistedPublishedAt = reactive<Record<PostLanguage, boolean>>({
    id: Boolean(params.article.translations.id?.published_at?.trim()),
    en: Boolean(params.article.translations.en?.published_at?.trim()),
  });

  const isPublishedAtLocked = computed(
    () => persistedPublishedAt[params.activeLanguage.value],
  );

  function initSaveBaseline() {
    initialEditableMetadata = params.editableMetadataSnapshot();

    if (!params.creating && typeof route.query.created === "string") {
      const createdStatus = route.query.created;
      if (createdStatus === "published") {
        showSaveNotice("success", t("save.published"));
      } else if (createdStatus === "draft") {
        showSaveNotice("success", t("save.draft"));
      }
      const nextQuery = { ...route.query };
      delete nextQuery.created;
      router.replace({ query: nextQuery });
    }
  }

  async function saveNewDraft() {
    if (isSaving.value || !params.isEditorReady.value) return;
    if (!params.availableTranslations.id || !params.availableTranslations.en) {
      showSaveNotice("error", t("save.languages"));
      return;
    }

    params.syncTranslationContent("id", "markdown");
    params.syncTranslationContent("en", "markdown");
    const metadata = params.editableMetadataSnapshot();
    const requestId = (creationId ??= globalThis.crypto.randomUUID());

    const input = parseDraftCreateInput({
      requestId,
      id: {
        metadata: metadata.id,
        body: params.translations.id.contentMarkdown,
      },
      en: {
        metadata: metadata.en,
        body: params.translations.en.contentMarkdown,
      },
    });

    if (!input.ok) {
      if (input.field === "status_mismatch") {
        showSaveNotice(
          "error",
          t("save.status"),
        );
      } else if (input.field === "publish" && input.missing?.length) {
        showSaveNotice(
          "error",
          t("save.missing", {
            language: input.language.toUpperCase(),
            fields: input.missing.map((field) => {
              const key = fieldKeys[field];
              return key ? t(key) : field;
            }).join(", "),
          }),
        );
      } else if (input.field === "title") {
        showSaveNotice(
          "error",
          t("save.title", { language: input.language.toUpperCase() }),
        );
      } else {
        showSaveNotice(
          "error",
          t("save.invalid", { language: input.language.toUpperCase() }),
        );
      }
      return;
    }

    isSaving.value = true;
    params.isSettingsOpen.value = false;

    try {
      const result = await request<{ id: string }>("/api/posts", {
        method: "POST",
        body: input.value,
      });
      if (
        typeof result.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          result.id,
        )
      ) {
        throw new Error("Unexpected draft ID.");
      }
      lists.invalidate("posts", "categories");
      params.captureSnapshot();
      writing.value = false;
      await router.replace({
        path: `/posts/${result.id}`,
        query: {
          lang: params.activeLanguage.value,
          created:
            params.translations.id.status === "publish" ? "published" : "draft",
        },
      });
    } catch (error: unknown) {
      const status = (error as { statusCode?: number }).statusCode;
      showSaveNotice(
        "error",
        status === 501
          ? t("save.disabled")
          : status === 409
            ? t("save.exists")
            : t("save.uncertain"),
      );
    } finally {
      isSaving.value = false;
    }
  }

  async function saveArticle() {
    if (params.creating) return saveNewDraft();
    if (isSaving.value || !params.isEditorReady.value) return;
    if (!params.availableTranslations.id || !params.availableTranslations.en) {
      showSaveNotice(
        "error",
        t("save.languages"),
      );
      return;
    }
    if (!editorVersion.value) {
      showSaveNotice(
        "error",
        t("save.offline"),
      );
      return;
    }
    if (!initialEditableMetadata) return;
    if (
      (params.translations.id.status === "publish" ||
        params.translations.en.status === "publish") &&
      !params.canPublish.value
    ) {
      showSaveNotice("error", params.publishDisabledReason.value);
      return;
    }

    const submittedMetadata = params.editableMetadataSnapshot();
    const changes = diffPostMetadata(
      initialEditableMetadata,
      submittedMetadata,
    );

    for (const lang of ["id", "en"] as const) {
      if (initialEditableMetadata[lang].publishedAt?.trim()) {
        if (versions[lang] && changes[lang]?.seoSlug !== undefined) {
          showSaveNotice(
            "error",
            t("save.slug"),
          );
          return;
        }
        if (
          changes[lang]?.publishedAt !== undefined &&
          !submittedMetadata[lang].publishedAt?.trim()
        ) {
          showSaveNotice(
            "error",
            t("save.date"),
          );
          return;
        }
      }
    }

    const hasMetadataChanges = Object.keys(changes).length > 0;
    if (hasMetadataChanges && !params.restoredRevision.value && !parsePostMetadataChanges(changes)) {
      showSaveNotice(
        "error",
        t("save.metadata", { titleLimit: SEO_TITLE_LIMIT, descriptionLimit: SEO_DESCRIPTION_LIMIT }),
      );
      return;
    }

    isSaving.value = true;
    params.isSettingsOpen.value = false;

    try {
      params.syncTranslationContent("id", "markdown");
      params.syncTranslationContent("en", "markdown");
      const submittedSnapshot = JSON.stringify({
        id: params.getTranslationSnapshot("id"),
        en: params.getTranslationSnapshot("en"),
      });

      const result = await request<{ editorVersion: string; versions: { id: string; en: string }; lastEditorName: string; modifiedAt: string }>(
        `/api/posts/${params.article.id}`,
        {
          method: "PUT",
          body: {
            revision: params.restoredRevision.value,
          editorVersion: editorVersion.value,
          idVersion: versions.id,
            enVersion: versions.en,
            idBody: params.translations.id.contentMarkdown,
            enBody: params.translations.en.contentMarkdown,
            ...(hasMetadataChanges ? { metadata: changes } : {}),
          },
        },
      );

      params.restoredRevision.value = undefined;
      editorVersion.value = result.editorVersion;
      lastEditorName.value = result.lastEditorName;
    modifiedAt.value = result.modifiedAt;
    versions.id = result.versions.id;
      versions.en = result.versions.en;
      if (hasMetadataChanges) {
        initialEditableMetadata = submittedMetadata;
        persistedPublishedAt.id = Boolean(
          submittedMetadata.id.publishedAt?.trim(),
        );
        persistedPublishedAt.en = Boolean(
          submittedMetadata.en.publishedAt?.trim(),
        );
      }

      const unchangedDuringSave =
        submittedSnapshot ===
        JSON.stringify({
          id: params.getTranslationSnapshot("id"),
          en: params.getTranslationSnapshot("en"),
        });

      for (const language of ["id", "en"] as const) {
        if (unchangedDuringSave) {
          params.originalContent[language].markdown =
            params.translations[language].contentMarkdown;
          params.originalContent[language].visual =
            params.translations[language].contentVisual;
        }
      }

      if (unchangedDuringSave) params.captureSnapshot();
      showSaveNotice(
        "success",
        unchangedDuringSave
          ? hasMetadataChanges
            ? t("save.saved")
            : t("save.content")
          : t("save.pending"),
      );
    } catch (error: unknown) {
      const status = (error as { statusCode?: number }).statusCode;
      showSaveNotice(
        "error",
        status === 409
          ? t("save.conflict")
          : status === 422
            ? t("save.format")
            : status === 501
              ? t("save.unsupported")
              : t("save.failed"),
      );
    } finally {
      lists.invalidate("posts",
        ...(changes.id?.categories !== undefined || changes.en?.categories !== undefined ? ["categories" as const] : []),
        ...(changes.id?.title !== undefined || changes.en?.title !== undefined ? ["comments" as const] : []),
      );
      isSaving.value = false;
    }
  }

  return {
    editorVersion,
    lastEditorName,
    modifiedAt,
    isSaving,
    isPublishedAtLocked,
    versions,
    initSaveBaseline,
    saveArticle,
  };
}
