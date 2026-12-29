import { mockPostListResponse } from "../../../shared/data/mock";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ action?: string }>(event).catch(() => null);

  if (body?.action === "owners") {
    return { result: mockPostListResponse.authors };
  }

  if (body?.action === "activity") {
    return { result: [] };
  }

  return { result: null };
});
