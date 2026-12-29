import type { PostLanguage } from "./post-detail";

export type PostStatus = "published" | "draft" | "trash";

export type PostFilterValue = "all" | PostStatus | "ai" | "noThumbnail";

export type PostActionType =
  | "publish"
  | "unpublish"
  | "trash"
  | "restore"
  | "delete";

export interface PostListText {
  translated?: boolean;
  seoReady?: boolean;
  title: string;
  description: string;
}

export interface PostListTranslationData extends PostListText {
  category: string;
  modifiedAt: string;
  modifiedAtIso?: string;
  status: PostStatus;
  isAiGenerated: boolean;
  hasThumbnail: boolean;
  thumbnailUrl?: string | null;
}

export interface PostListData extends PostListTranslationData {
  id: string;
  editorVersion: string;
  authorKey: string;
  authorName: string | null;
  authorIsAi: boolean;
  translations?: Partial<Record<PostLanguage, PostListText>>;
}

export interface PostListResponse {
  items: PostListData[];
  authors: { key: string; name: string | null }[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
  counts: Record<PostFilterValue, number>;
}
