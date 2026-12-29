import { useStudioLists } from "~/stores/studioLists";

// Advisory only. The save mutation still checks the version atomically.
export function useArticleVersion(id: string, version: Ref<string | undefined>, saving: Ref<boolean>, creating: boolean) {
  const conflict = ref(false);
  if (creating || import.meta.server) return conflict;
  const lists = useStudioLists();
  const { request } = useStudioFeedback();
  const auth = useAuthStore();
  let lastCheck = Date.now();
  let checking = false;
  let queued = false;
  let disposed = false;
  let timer: ReturnType<typeof setInterval>;
  let debounce: ReturnType<typeof setTimeout>;

  async function check() {
    const expected = version.value;
    if (disposed || !expected || document.hidden || !auth.isAuthorized || conflict.value ||
        saving.value || checking || (!queued && Date.now() - lastCheck < 15000)) return;
    checking = true;
    queued = false;
    lastCheck = Date.now();
    try {
      const { result } = await request<{ result: string | null }>("/api/posts/workflow", {
        method: "POST", body: { action: "version", id }, timeout: 8000, retry: 0,
      });
      if (!disposed && !saving.value && version.value === expected && result !== undefined && result !== expected) {
        conflict.value = true;
        lists.invalidate("posts", "categories");
      }
    } catch {
      // Transient errors do not discard edits or imply a conflict.
    } finally {
      checking = false;
      if (queued && !disposed) schedule();
    }
  }

  function schedule() {
    queued = true;
    clearTimeout(debounce);
    debounce = setTimeout(check, 300);
  }

  const stop = lists.listen(names => { if (names.includes("posts")) schedule(); });
  watch(version, () => { conflict.value = false; lastCheck = Date.now(); });
  watch(saving, busy => { if (!busy && queued) schedule(); });
  onMounted(() => {
    timer = setInterval(check, 60000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
  });
  onBeforeUnmount(() => {
    disposed = true;
    stop();
    clearInterval(timer);
    clearTimeout(debounce);
    window.removeEventListener("focus", check);
    document.removeEventListener("visibilitychange", check);
  });
  return conflict;
}
