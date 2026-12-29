export type MediaSource = "unsplash" | "uploaded";
export type MediaArticleLanguage = "id" | "en";

export interface MediaArticle {
  id: string;
  title: string;
  titles?: Partial<Record<MediaArticleLanguage, string>>;
}

export interface MediaData {
  id: string;
  url: string;
  alt: string;
  source: MediaSource;
  sourceUrl: string;
  postCount: number;
  articleTitles: string[];

  photographer?: string;
  photographerUrl?: string;
  filename?: string;
  size?: number;
  articles?: MediaArticle[];
}
