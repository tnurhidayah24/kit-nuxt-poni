import type { StudioCommentPage } from "../types/comment";
import type { MediaData } from "../types/media";
import type { PostEditorArticle } from "../types/post-detail";
import type { PostListData, PostListResponse } from "../types/post";
import type { StudioCategoryPage, StudioOverview } from "../types/studio-summary";
import type { UserListResponse } from "../types/user";

const nowIso = "2026-12-30T08:00:00.000Z";

export const mockPosts: PostListData[] = [
  {
    id: "post-1",
    editorVersion: "v1",
    title: "Memulai Project Dashboard dengan Nuxt 4",
    description: "Panduan singkat menyiapkan layout, tema Tailwind, dan struktur komponen modular.",
    category: "Frontend",
    modifiedAt: "2 hari lalu",
    modifiedAtIso: "2026-12-28T10:30:00.000Z",
    status: "published",
    isAiGenerated: false,
    hasThumbnail: true,
    thumbnailUrl: "/img/1-d98c8cb6-71d2-4803-a87b-b80085cd4c0c.jpg",
    authorKey: "admin",
    authorName: "Admin Demo",
    authorIsAi: false,
    translated: true,
    seoReady: true,
    translations: {
      id: {
        title: "Memulai Project Dashboard dengan Nuxt 4",
        description: "Panduan singkat menyiapkan layout, tema Tailwind, dan struktur komponen modular.",
        translated: true,
        seoReady: true,
      },
      en: {
        title: "Getting Started with a Nuxt 4 Dashboard",
        description: "A quick guide to setting up layouts, Tailwind theme, and modular components.",
        translated: true,
        seoReady: true,
      },
    },
  },
  {
    id: "post-2",
    editorVersion: "v1",
    title: "Menyusun Mock Data yang Rapi di TypeScript",
    description: "Gunakan shared/data/ agar frontend siap pakai sebelum backend selesai dibangun.",
    category: "Architecture",
    modifiedAt: "5 hari lalu",
    modifiedAtIso: "2026-12-25T09:15:00.000Z",
    status: "draft",
    isAiGenerated: false,
    hasThumbnail: false,
    thumbnailUrl: null,
    authorKey: "admin",
    authorName: "Admin Demo",
    authorIsAi: false,
    translated: true,
    seoReady: false,
    translations: {
      id: {
        title: "Menyusun Mock Data yang Rapi di TypeScript",
        description: "Gunakan shared/data/ agar frontend siap pakai sebelum backend selesai dibangun.",
        translated: true,
        seoReady: false,
      },
      en: {
        title: "Structuring Clean Mock Data in TypeScript",
        description: "Use shared/data/ to keep the frontend productive before the backend is ready.",
        translated: true,
        seoReady: false,
      },
    },
  },
  {
    id: "post-3",
    editorVersion: "v1",
    title: "Tips Konsistensi Desain Minimalis di Dashboard",
    description: "Mengatur spasi, hierarki tipografi, dan mode gelap agar antarmuka tetap nyaman.",
    category: "Design",
    modifiedAt: "1 minggu lalu",
    modifiedAtIso: "2026-12-23T14:20:00.000Z",
    status: "published",
    isAiGenerated: false,
    hasThumbnail: true,
    thumbnailUrl: "/img/3-60a59f2c-db89-4e02-9052-463461624741.jpg",
    authorKey: "editor",
    authorName: "Editor Demo",
    authorIsAi: false,
    translated: true,
    seoReady: true,
    translations: {
      id: {
        title: "Tips Konsistensi Desain Minimalis di Dashboard",
        description: "Mengatur spasi, hierarki tipografi, dan mode gelap agar antarmuka tetap nyaman.",
        translated: true,
        seoReady: true,
      },
      en: {
        title: "Minimalist Design Consistency in Dashboards",
        description: "Balancing spacing, typography hierarchy, and dark mode for comfortable UI.",
        translated: true,
        seoReady: true,
      },
    },
  },
];

export const mockPostDetail = (id: string): PostEditorArticle => {
  const found = mockPosts.find((item) => item.id === id) ?? mockPosts[0]!;
  return {
    id: found.id,
    translationKey: found.id,
    editorVersion: found.editorVersion,
    authorName: found.authorName,
    lastEditorName: found.authorName,
    createdAt: found.modifiedAtIso ?? nowIso,
    modifiedAt: found.modifiedAtIso ?? nowIso,
    isDraft: found.status === "draft",
    viewerId: "mock-admin",
    versions: { id: "v1", en: "v1" },
    translations: {
      id: {
        article_id: found.id,
        layout: 1,
        language: "id",
        translation_key: found.id,
        status: found.status === "published" ? "publish" : found.status,
        published_at: found.status === "published" ? nowIso : null,
        thumbnail: found.thumbnailUrl
          ? {
              alt: found.title,
              url: found.thumbnailUrl,
              photographer: "Demo Library",
              photographer_url: "",
              source_url: found.thumbnailUrl,
            }
          : null,
        title: found.translations?.id?.title ?? found.title,
        description: found.translations?.id?.description ?? found.description,
        readingTime: 4,
        post_modified: found.modifiedAtIso ?? nowIso,
        categories: [found.category],
        seo: {
          title: found.title,
          description: found.description,
          slug: found.id,
        },
        content: "# " + found.title + "\n\nIni adalah konten contoh dari mock data `shared/data/mock.ts`.\n\nSilakan hubungkan ke API backend pilihan Anda kapan saja.",
        source_path: `mock/${found.id}.id.md`,
      },
      en: {
        article_id: found.id,
        layout: 1,
        language: "en",
        translation_key: found.id,
        status: found.status === "published" ? "publish" : found.status,
        published_at: found.status === "published" ? nowIso : null,
        thumbnail: found.thumbnailUrl
          ? {
              alt: found.translations?.en?.title ?? found.title,
              url: found.thumbnailUrl,
              photographer: "Demo Library",
              photographer_url: "",
              source_url: found.thumbnailUrl,
            }
          : null,
        title: found.translations?.en?.title ?? found.title,
        description: found.translations?.en?.description ?? found.description,
        readingTime: 4,
        post_modified: found.modifiedAtIso ?? nowIso,
        categories: [found.category],
        seo: {
          title: found.translations?.en?.title ?? found.title,
          description: found.translations?.en?.description ?? found.description,
          slug: found.id,
        },
        content: "# " + (found.translations?.en?.title ?? found.title) + "\n\nThis is sample content from `shared/data/mock.ts`.\n\nConnect it to any backend API whenever you are ready.",
        source_path: `mock/${found.id}.en.md`,
      },
    },
  };
};

export const mockOverview: StudioOverview = {
  active: mockPosts.length,
  published: mockPosts.filter((p) => p.status === "published").length,
  draft: mockPosts.filter((p) => p.status === "draft").length,
  missing: 0,
  category_count: 3,
  pending_count: 1,
  categories: [
    { name: "Frontend", postCount: 8 },
    { name: "Architecture", postCount: 5 },
    { name: "Design", postCount: 4 },
  ],
  posts: mockPosts.map((post) => ({
    id: post.id,
    title: post.title,
    status: post.status,
    modifiedAtIso: post.modifiedAtIso ?? nowIso,
    thumbnailUrl: post.thumbnailUrl ?? null,
  })),
  comments: [
    {
      id: "c-1",
      author: "Rina Pratama",
      message: "Tampilan starter-nya rapi dan ringan banget!",
      threadTitle: mockPosts[0]!.title,
    },
  ],
};

export const mockPostListResponse: PostListResponse = {
  items: mockPosts,
  authors: [
    { key: "admin", name: "Admin Demo" },
    { key: "editor", name: "Editor Demo" },
  ],
  total: mockPosts.length,
  totalPages: 1,
  page: 1,
  limit: 20,
  counts: {
    all: mockPosts.length,
    published: mockPosts.filter((p) => p.status === "published").length,
    draft: mockPosts.filter((p) => p.status === "draft").length,
    trash: 0,
    ai: mockPosts.filter((p) => p.isAiGenerated).length,
    noThumbnail: mockPosts.filter((p) => !p.hasThumbnail).length,
  },
};

export const mockCategories: StudioCategoryPage = {
  unused: 0,
  inactive: 0,
  total: 3,
  popular: 1,
  medium: 1,
  rare: 1,
  single: 0,
  top: { name: "Frontend", postCount: 8 },
  matched: 3,
  maximum: 8,
  items: [
    { id: 1, name: "Frontend", slug: "frontend", description: "UI, Vue, Nuxt, Tailwind CSS", is_active: true, sort_order: 1, linked: 8, postCount: 8, version: "v1" },
    { id: 2, name: "Architecture", slug: "architecture", description: "Pola kode dan struktur proyek", is_active: true, sort_order: 2, linked: 5, postCount: 5, version: "v1" },
    { id: 3, name: "Design", slug: "design", description: "Sistem desain dan pengalaman pengguna", is_active: true, sort_order: 3, linked: 4, postCount: 4, version: "v1" },
  ],
};

export const mockComments: StudioCommentPage = {
  total: 2,
  nextCursor: null,
  comments: [
    {
      id: "c-1",
      parent: null,
      author: "Rina Pratama",
      avatarUrl: null,
      message: "Tampilan starter-nya rapi dan ringan banget!",
      createdAt: "2026-12-29T12:00:00.000Z",
      threadTitle: mockPosts[0]!.title,
      threadUrl: null,
      isAdmin: false,
      status: "pending",
    },
    {
      id: "c-2",
      parent: "c-1",
      author: "Admin Demo",
      avatarUrl: null,
      message: "Terima kasih! Silakan sesuaikan mock data sesuai kebutuhan.",
      createdAt: "2026-12-29T12:30:00.000Z",
      threadTitle: mockPosts[0]!.title,
      threadUrl: null,
      isAdmin: true,
      status: "approved",
    },
  ],
};

export const mockUsers: UserListResponse = {
  total: 2,
  page: 1,
  limit: 20,
  totalPages: 1,
  counts: { all: 2, admin: 1, user: 1, verified: 2, unverified: 0, disabled: 0 },
  items: [
    {
      id: "mock-admin",
      version: "v1",
      display_name: "Admin Demo",
      email: "admin@example.com",
      role: "admin",
      email_verified: true,
      has_password: true,
      providers: ["email"],
      disabled_reason: null,
      disabled_at: null,
      last_login_at: nowIso,
      created_at: "2026-12-01T00:00:00.000Z",
      updated_at: nowIso,
    },
    {
      id: "mock-editor",
      version: "v1",
      display_name: "Editor Demo",
      email: "editor@example.com",
      role: "user",
      email_verified: true,
      has_password: true,
      providers: ["email"],
      disabled_reason: null,
      disabled_at: null,
      last_login_at: "2026-12-28T08:00:00.000Z",
      created_at: "2026-12-10T00:00:00.000Z",
      updated_at: "2026-12-28T08:00:00.000Z",
    },
  ],
};

export const mockMediaUploads: MediaData[] = [
  {
    id: "media-1",
    url: "/img/1-d98c8cb6-71d2-4803-a87b-b80085cd4c0c.jpg",
    alt: "Sample image 1",
    source: "uploaded",
    sourceUrl: "/img/1-d98c8cb6-71d2-4803-a87b-b80085cd4c0c.jpg",
    filename: "1-d98c8cb6-71d2-4803-a87b-b80085cd4c0c.jpg",
    size: 457654,
    postCount: 1,
    articleTitles: [mockPosts[0]!.title],
    articles: [{ id: mockPosts[0]!.id, title: mockPosts[0]!.title }],
  },
  {
    id: "media-2",
    url: "/img/2-225935b4-6aa5-4f85-a87a-08f6970712dc.jpg",
    alt: "Sample image 2",
    source: "uploaded",
    sourceUrl: "/img/2-225935b4-6aa5-4f85-a87a-08f6970712dc.jpg",
    filename: "2-225935b4-6aa5-4f85-a87a-08f6970712dc.jpg",
    size: 484495,
    postCount: 0,
    articleTitles: [],
    articles: [],
  },
  {
    id: "media-3",
    url: "/img/3-60a59f2c-db89-4e02-9052-463461624741.jpg",
    alt: "Sample image 3",
    source: "uploaded",
    sourceUrl: "/img/3-60a59f2c-db89-4e02-9052-463461624741.jpg",
    filename: "3-60a59f2c-db89-4e02-9052-463461624741.jpg",
    size: 434271,
    postCount: 1,
    articleTitles: [mockPosts[2]!.title],
    articles: [{ id: mockPosts[2]!.id, title: mockPosts[2]!.title }],
  },
  {
    id: "media-4",
    url: "/img/5-3ab93a19-7ed9-4107-aba5-c391849d0f97.jpg",
    alt: "Sample image 4",
    source: "uploaded",
    sourceUrl: "/img/5-3ab93a19-7ed9-4107-aba5-c391849d0f97.jpg",
    filename: "5-3ab93a19-7ed9-4107-aba5-c391849d0f97.jpg",
    size: 493981,
    postCount: 0,
    articleTitles: [],
    articles: [],
  },
];
export const mockMediaUnsplash: MediaData[] = [];

export const mockSessions = [
  {
    id: "sess-1",
    device: "Chrome on Windows",
    started: "2026-12-30T05:00:00.000Z",
    expires: "2027-01-29T05:00:00.000Z",
    current: true,
  },
  {
    id: "sess-2",
    device: "Safari on iPhone",
    started: "2026-12-27T14:20:00.000Z",
    expires: "2027-01-26T14:20:00.000Z",
    current: false,
  },
];
