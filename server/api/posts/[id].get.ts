import { mockPostDetail } from "../../../shared/data/mock";

export default defineEventHandler((event) => {
  const id = getRouterParam(event, "id") ?? "post-1";
  return mockPostDetail(id);
});
