<template>
  <PostEditorExisting :article="blankArticle" creating />
</template>

<script lang="ts" setup>
import type { PostEditorArticle, PostEditorTranslation, PostLanguage } from "#shared/types/post-detail";

definePageMeta({ layout: "default", collapseSidebar: true, key: (route) => route.path });

function blankTranslation(language: PostLanguage): PostEditorTranslation {
  return {
    article_id: "", source_path: "", translation_key: "", language,
    layout: 2, status: "draft", published_at: null, post_modified: "",
    title: "", description: "", content: "", readingTime: 0,
    thumbnail: null, categories: [], seo: { slug: "", title: "", description: "" },
  };
}
const blankArticle: PostEditorArticle = {
  id: "new",
  translationKey: "",
  translations: { id: blankTranslation("id"), en: blankTranslation("en") },
};
</script>
