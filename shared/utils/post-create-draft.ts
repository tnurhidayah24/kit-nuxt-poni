import type { PostLanguage } from "../types/post-detail";
import {
  parsePostMetadataChanges,
  type EditablePostMetadata,
} from "./post-save-metadata.ts";

type DraftTranslation = {
  metadata: Partial<EditablePostMetadata> & { title: string };
  body: string;
};
type DraftInput = {
  requestId: string;
  id: DraftTranslation;
  en: DraftTranslation;
};
type DraftCheck =
  | { ok: true; value: DraftInput }
  | {
      ok: false;
      field:
        | "title"
        | "content"
        | "metadata"
        | "request"
        | "status_mismatch"
        | "publish";
      language: PostLanguage;
      missing?: string[];
    };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseDraftCreateInput(input: unknown): DraftCheck {
  if (
    !record(input) ||
    Object.keys(input).some(
      (key) => !["requestId", "id", "en"].includes(key),
    ) ||
    typeof input.requestId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      input.requestId,
    )
  ) {
    return { ok: false, field: "request", language: "id" };
  }

  const translations: Partial<Record<PostLanguage, DraftTranslation>> = {};
  for (const language of ["id", "en"] as const) {
    const entry = input[language];
    if (
      !record(entry) ||
      Object.keys(entry).some((key) => key !== "metadata" && key !== "body") ||
      typeof entry.body !== "string" ||
      entry.body.includes("\0") ||
      new TextEncoder().encode(entry.body).length > 5_000_000
    ) {
      return { ok: false, field: "content", language };
    }
    if (!record(entry.metadata) || typeof entry.metadata.title !== "string") {
      return { ok: false, field: "title", language };
    }
    const title = entry.metadata.title.trim();
    if (!parsePostMetadataChanges({ [language]: { title } })) {
      return { ok: false, field: "title", language };
    }
    const metadata: Record<string, unknown> = { ...entry.metadata, title };
    if (typeof metadata.description === "string") {
      metadata.description = metadata.description.trim();
    }
    if (typeof metadata.seoTitle === "string") {
      metadata.seoTitle = metadata.seoTitle.trim();
    }
    if (typeof metadata.seoSlug === "string") {
      metadata.seoSlug = metadata.seoSlug.trim();
    }
    if (typeof metadata.seoDescription === "string") {
      metadata.seoDescription = metadata.seoDescription.trim();
    }
    if (Array.isArray(metadata.categories)) {
      metadata.categories = metadata.categories
        .map((c) => (typeof c === "string" ? c.trim() : c))
        .filter((c) => c !== "");
    }
    if (metadata.seoTitle === "") delete metadata.seoTitle;
    if (metadata.seoSlug === "") delete metadata.seoSlug;
    const normalized = parsePostMetadataChanges({ [language]: metadata })?.[
      language
    ];
    if (!normalized) return { ok: false, field: "metadata", language };

    if (normalized.status === "publish") {
      const missing: string[] = [];
      if (!entry.body.trim()) missing.push("isi artikel");
      if (!normalized.description?.trim()) missing.push("deskripsi");
      if (!normalized.categories?.length) missing.push("kategori");
      if (!normalized.seoSlug) missing.push("SEO slug");
      if (!normalized.seoTitle) missing.push("SEO title");
      if (!normalized.seoDescription?.trim()) missing.push("SEO description");
      if (missing.length > 0) {
        return { ok: false, field: "publish", language, missing };
      }
    }

    translations[language] = {
      metadata: { ...normalized, title },
      body: entry.body,
    };
  }
  const { id, en } = translations;
  if (!id || !en) return { ok: false, field: "request", language: "id" };

  const idStatus = id.metadata.status ?? "draft";
  const enStatus = en.metadata.status ?? "draft";
  if (idStatus !== enStatus) {
    return { ok: false, field: "status_mismatch", language: "id" };
  }

  return { ok: true, value: { requestId: input.requestId, id, en } };
}
