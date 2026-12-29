import type { PostLanguage } from "#shared/types/post-detail";
import {
  countSeoTitle,
  SEO_DESCRIPTION_LIMIT,
  SEO_TITLE_LIMIT,
} from "#shared/utils/post-save-metadata";
import type { EditorMode, TranslationEditorState } from "./usePostEditorState";

export function usePostEditorGuard(params: {
  translations: Record<PostLanguage, TranslationEditorState>;
  getContentSnapshot: (language: PostLanguage) => {
    mode: EditorMode;
    value: string;
  };
  getTranslationSnapshot: (language: PostLanguage) => unknown;
  editorPath: string;
}) {
  const { t } = useI18n();
  const publishMissingByLanguage = computed(() => {
    const missing: { language: string; fields: string[] }[] = [];
    for (const lang of ["id", "en"] as const) {
      const translation = params.translations[lang];
      const fields: string[] = [];

      const title = translation.title.trim();
      if (!title || countSeoTitle(title) > 200) fields.push(t("editor.fieldTitle"));

      const source = params.getContentSnapshot(lang);
      const bodyText = source.value;
      if (!bodyText.trim()) fields.push(t("editor.fieldBody"));

      const desc = translation.description.trim();
      if (!desc || countSeoTitle(desc) > 2000) fields.push(t("editor.fieldDesc"));

      const categories = translation.categories.map((c) => c.trim()).filter(Boolean);
      if (categories.length === 0) fields.push(t("categories.item"));

      const slug = translation.seo.slug.trim();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 200) {
        fields.push("Slug");
      }

      const seoTitle = translation.seo.title.trim();
      if (!seoTitle || countSeoTitle(seoTitle) > SEO_TITLE_LIMIT) {
        fields.push(t("editor.seoTitle"));
      }

      const seoDesc = translation.seo.description.trim();
      if (!seoDesc || countSeoTitle(seoDesc) > SEO_DESCRIPTION_LIMIT) {
        fields.push(t("editor.seoDescription"));
      }

      if (fields.length > 0) {
        missing.push({ language: lang.toUpperCase(), fields });
      }
    }
    return missing;
  });

  const canPublish = computed(
    () => publishMissingByLanguage.value.length === 0,
  );
  const publishDisabledReason = computed(() => {
    if (canPublish.value) return "";
    const details = publishMissingByLanguage.value
      .map((item) => `${item.language}: ${item.fields.join(", ")}`)
      .join("; ");
    return t("editor.required", { details });
  });

  const { isDirty, captureSnapshot } = useDirtyState(() => ({
    id: params.getTranslationSnapshot("id"),
    en: params.getTranslationSnapshot("en"),
  }));

  const { setPostDirty, confirmLeavingPost } = useUnsavedPostChanges();

  function warnBeforeUnload(event: BeforeUnloadEvent) {
    event.preventDefault();
    event.returnValue = t("editor.unsaved");
  }

  onBeforeRouteLeave(() => confirmLeavingPost());
  onBeforeRouteUpdate(
    (to, from) => to.path === from.path || confirmLeavingPost(),
  );

  if (import.meta.client) {
    watch(
      isDirty,
      (dirty) => {
        setPostDirty(params.editorPath, dirty);
        if (dirty) {
          window.addEventListener("beforeunload", warnBeforeUnload);
        } else {
          window.removeEventListener("beforeunload", warnBeforeUnload);
        }
      },
      { flush: "sync" },
    );

    onBeforeUnmount(() => {
      window.removeEventListener("beforeunload", warnBeforeUnload);
      setPostDirty(params.editorPath, false);
    });
  }

  return {
    canPublish,
    publishDisabledReason,
    isDirty,
    captureSnapshot,
  };
}
