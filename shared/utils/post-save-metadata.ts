import type { PostLanguage, PostTranslation } from "../types/post-detail";

export const SEO_TITLE_LIMIT = 60;

export type EditablePostMetadata = {
  layout: number;
  status: "draft" | "publish";
  publishedAt: string | null;
  seoSlug: string;
  seoTitle: string;
  title: string;
  description: string;
  seoDescription: string;
  categories: string[];
  thumbnail: PostTranslation["thumbnail"];
};
export type PostMetadataChanges = Partial<
  Record<PostLanguage, Partial<EditablePostMetadata>>
>;

export function countSeoTitle(value: string) {
  return Array.from(value).length;
}

export function truncateAtWordBoundary(value: string, limit: number): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  const chars = Array.from(normalized);
  if (chars.length <= limit) return normalized;

  const sliced = chars.slice(0, limit).join("");
  if (chars[limit] === " ") return sliced.trimEnd();

  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > 0) return sliced.slice(0, lastSpace).trimEnd();
  return sliced;
}

export function diffPostMetadata(
  before: Record<PostLanguage, EditablePostMetadata>,
  after: Record<PostLanguage, EditablePostMetadata>,
): PostMetadataChanges {
  const changes: PostMetadataChanges = {};
  for (const language of ["id", "en"] as const) {
    const previous = before[language];
    const next = after[language];
    const delta: Partial<EditablePostMetadata> = {};
    if (previous.layout !== next.layout) delta.layout = next.layout;
    if (previous.status !== next.status) delta.status = next.status;
    if (previous.publishedAt !== next.publishedAt)
      delta.publishedAt = next.publishedAt;
    if (previous.seoSlug !== next.seoSlug) delta.seoSlug = next.seoSlug;
    if (previous.seoTitle !== next.seoTitle) delta.seoTitle = next.seoTitle;
    if (previous.title !== next.title) delta.title = next.title;
    if (previous.description !== next.description)
      delta.description = next.description;
    if (previous.seoDescription !== next.seoDescription)
      delta.seoDescription = next.seoDescription;
    if (JSON.stringify(previous.categories) !== JSON.stringify(next.categories))
      delta.categories = next.categories;
    if (JSON.stringify(previous.thumbnail) !== JSON.stringify(next.thumbnail))
      delta.thumbnail = next.thumbnail;
    if (Object.keys(delta).length > 0) changes[language] = delta;
  }
  return changes;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export const SEO_DESCRIPTION_LIMIT = 160;

const thumbnailFields = [
  "alt",
  "url",
  "photographer",
  "photographer_url",
  "source_url",
] as const;
type ThumbnailField = (typeof thumbnailFields)[number];

function validText(
  value: unknown,
  min: number,
  max: number,
  multiline = false,
): value is string {
  if (typeof value !== "string" || value.trim() !== value) return false;
  if (countSeoTitle(value) < min || countSeoTitle(value) > max) return false;
  const inspected = multiline ? value.replace(/[\r\n\t]/g, "") : value;
  return !/[\p{Cc}\u2028\u2029]/u.test(inspected);
}

function isUnsplashUrl(
  value: unknown,
  hosts: readonly string[],
): value is string {
  if (!validText(value, 1, 2048)) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      hosts.includes(url.hostname)
    );
  } catch {
    return false;
  }
}

function readThumbnail(
  value: unknown,
): PostTranslation["thumbnail"] | undefined {
  if (value === null) return null;
  if (!isRecord(value) || Object.keys(value).length !== thumbnailFields.length)
    return undefined;
  if (
    !validText(value.alt, 0, 300) ||
    !validText(value.photographer, 0, 150) ||
    !isUnsplashUrl(value.url, ["images.unsplash.com"]) ||
    !isUnsplashUrl(value.photographer_url, [
      "unsplash.com",
      "www.unsplash.com",
    ]) ||
    !isUnsplashUrl(value.source_url, ["unsplash.com", "www.unsplash.com"])
  )
    return undefined;
  const result = {} as Record<ThumbnailField, string>;
  for (const field of thumbnailFields) result[field] = value[field] as string;
  return result;
}

export function hasPublishingPostChanges(changes: PostMetadataChanges) {
  return Object.values(changes).some((delta) =>
    Object.keys(delta).some(
      (field) =>
        field === "status" || field === "publishedAt" || field === "seoSlug",
    ),
  );
}

export function hasEditorialPostChanges(changes: PostMetadataChanges) {
  return Object.values(changes).some((delta) =>
    Object.keys(delta).some(
      (field) => field !== "layout" && field !== "seoTitle",
    ),
  );
}

export function parsePostMetadataChanges(
  input: unknown,
): PostMetadataChanges | null {
  if (!isRecord(input)) return null;
  const result: PostMetadataChanges = {};
  for (const [language, fields] of Object.entries(input)) {
    if ((language !== "id" && language !== "en") || !isRecord(fields))
      return null;
    const delta: Partial<EditablePostMetadata> = {};
    for (const [field, value] of Object.entries(fields)) {
      if (
        field === "layout" &&
        typeof value === "number" &&
        [1, 2, 3].includes(value)
      ) {
        delta.layout = value;
      } else if (
        field === "status" &&
        (value === "draft" || value === "publish")
      ) {
        delta.status = value;
      } else if (
        field === "publishedAt" &&
        (value === null ||
          (validText(value, 1, 64) && !Number.isNaN(Date.parse(value))))
      ) {
        delta.publishedAt = value;
      } else if (
        field === "seoSlug" &&
        validText(value, 1, 200) &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
      ) {
        delta.seoSlug = value;
      } else if (
        field === "seoTitle" &&
        typeof value === "string" &&
        validText(value, 1, SEO_TITLE_LIMIT)
      ) {
        delta.seoTitle = value;
      } else if (field === "title" && validText(value, 1, 200)) {
        delta.title = value;
      } else if (field === "description" && validText(value, 0, 2000, true)) {
        delta.description = value;
      } else if (
        field === "seoDescription" &&
        validText(value, 0, SEO_DESCRIPTION_LIMIT)
      ) {
        delta.seoDescription = value;
      } else if (
        field === "categories" &&
        Array.isArray(value) &&
        value.length <= 30 &&
        value.every((category) => validText(category, 1, 80)) &&
        new Set(value).size === value.length
      ) {
        delta.categories = [...value];
      } else if (field === "thumbnail") {
        const thumbnail = readThumbnail(value);
        if (thumbnail === undefined) return null;
        delta.thumbnail = thumbnail;
      } else {
        return null;
      }
    }
    if (Object.keys(delta).length > 0) result[language] = delta;
  }
  return Object.keys(result).length > 0 ? result : null;
}
