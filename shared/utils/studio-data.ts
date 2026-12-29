export function responseStatus(error: unknown): number {
  if (!error || typeof error !== "object") return 0;
  const value = error as { statusCode?: number; status?: number };
  return Number(value.statusCode ?? value.status) || 0;
}

export function canKeepList(error: unknown) {
  const status = responseStatus(error);
  return status === 408 || status === 429 || status >= 500 ||
    (!status && error instanceof Error && ["FetchError", "TimeoutError", "TypeError"].includes(error.name));
}

export function graphqlStatus(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) && value >= 400 && value <= 599
    ? value : 502;
}

export const commentStatuses = ["pending", "published", "hidden"] as const;
export type CommentStatus = typeof commentStatuses[number];

export function isCommentStatus(value: unknown): value is CommentStatus {
  return commentStatuses.some(status => status === value);
}

export function commentQuery(filter: CommentStatus | "all"): { status?: CommentStatus } {
  return filter === "all" ? {} : { status: filter };
}
