// API budgets in milliseconds. Use the fixed server field, never a client alias.
const targets = new Map<string, number>([
  ["GraphQL · studio_overview", 500],
  ["GraphQL · studio_article_page", 500],
  ["GraphQL · studio_category_page", 400],
  ["GraphQL · article_comment_page", 400],
  ["REST · users", 400],
  ["GraphQL · ai_agent_page", 500],
  ["REST · activity", 600],
]);

export function apiBudget(endpoint: string | null, p95: number | null, samples: number) {
  const target = endpoint && targets.get(endpoint);
  if (!target || p95 == null || !Number.isFinite(p95)) return null;
  // A percentile based on fewer than 20 requests is largely the maximum.
  const state = samples < 20 ? "sampling" : p95 < target ? "within" : "over";
  return { target, state };
}
