export type PostLanguage = "id" | "en";

export interface PostTranslation {
  article_id: string;
  layout: number;
  language: PostLanguage;
  translation_key: string;
  status: "publish" | "draft" | "trash";
  published_at: string | null;

  thumbnail: {
    alt: string;
    url: string;
    photographer: string;
    photographer_url: string;
    source_url: string;
  } | null;

  title: string;
  description: string;
  readingTime: number;
  post_modified: string;
  categories: string[];

  seo: {
    title: string;
    description: string;
    slug: string;
  };

  content: string;
}

export interface PostData {
  id: string;
  translationKey: string;
  layout: number;
  translations: Record<PostLanguage, PostTranslation>;
}

export interface PostEditorTranslation extends PostTranslation {
  source_path: string;
}

export interface PostEditorArticle {
  aiAgentId?: string | null;
  authorName?: string | null;
  lastEditorName?: string | null;
  createdAt?: string;
  modifiedAt?: string;
  proposal?: string | null;
  layoutProposal?: string | null;
  isDraft?: boolean;
  id: string;
  translationKey: string;
  translations: Record<PostLanguage, PostEditorTranslation | null>;
  viewerId?: string;
  editorVersion?: string;
  versions?: Record<PostLanguage, string | null>;
}
