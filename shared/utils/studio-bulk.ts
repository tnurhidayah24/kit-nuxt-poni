// Preserve per-item validation. Never automatically retry writes.
export async function runStudioBulk(ids: string[], perform: (id: string) => Promise<void>) {
  const queue = [...new Set(ids)];
  const failed: string[] = [];
  let cursor = 0;
  let lastStatus = 0;
  let stopped = false;
  async function worker() {
    while (!stopped && cursor < queue.length) {
      const id = queue[cursor++]!;
      try {
        await perform(id);
      } catch (error) {
        failed.push(id);
        const cause = error as { statusCode?: number; status?: number } | null;
        const status = cause?.statusCode ?? cause?.status ?? 0;
        if (!stopped) lastStatus = status;
        if ([401, 403, 429].includes(status)) stopped = true;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
  const skipped = queue.slice(cursor);
  return { succeeded: cursor - failed.length, failed, skipped, lastStatus };
}
