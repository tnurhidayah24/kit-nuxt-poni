import type { CategoryListData } from "./category";

export interface ManagedCategory extends CategoryListData {
  id: number;
  slug: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  linked: number;
  version: string;
}

export interface StudioCategoryPage {
  unused: number;
  inactive: number;
  total: number;
  popular: number;
  medium: number;
  rare: number;
  single: number;
  top: CategoryListData | null;
  matched: number;
  maximum: number | null;
  items: ManagedCategory[];
}

export interface StudioOverview {
  active: number;
  published: number;
  draft: number;
  missing: number;
  category_count: number;
  pending_count: number;
  categories: CategoryListData[];
  posts: {
    id: string;
    title: string;
    status: string;
    modifiedAtIso: string;
    thumbnailUrl: string | null;
  }[];
  comments: { id: string; author: string; message: string; threadTitle: string | null }[];
}
