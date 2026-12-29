import { useStudioFeedback } from "./useStudioFeedback";
import { canKeepList } from "#shared/utils/studio-data";
import { useStudioLists } from "~/stores/studioLists";
import { listKey, listLifetime, type ListQuery, type StudioResource } from "#shared/utils/studio-cache";

export function useStudioList<T>(
  resource: StudioResource,
  query: MaybeRef<ListQuery> = {},
  ttl = listLifetime[resource],
) {
  const { request } = useStudioFeedback();
  const cache = useStudioLists();
  const key = computed(() => listKey(resource, unref(query)));
  const data = shallowRef<T | undefined>(cache.peek<T>(key.value, ttl));
  const error = shallowRef<unknown>();
  const pending = ref(data.value === undefined);
  const refreshing = ref(false);
  const stale = computed(() => Boolean(error.value && data.value !== undefined));
  const status = computed(() =>
    pending.value ? "pending" : error.value && !stale.value ? "error" : "success",
  );
  let sequence = 0;

  async function load(force = false, background = false) {
    changed = false;
    const id = ++sequence;
    const current = key.value;
    const params = unref(query);
    const hit = cache.peek<T>(current, ttl);
    if (!force && hit !== undefined) {
      refreshing.value = false;
      data.value = hit;
      pending.value = false;
      error.value = undefined;
      return;
    }
    if (!background) data.value = undefined;
    pending.value = data.value === undefined;
    refreshing.value = !pending.value;
    if (pending.value) error.value = undefined;
    try {
      const result = await cache.read<T>(current, ttl, async () => {
        const start = performance.now();
        try {
          return await request<T>("/api/" + resource, { query: params, retry: 0, timeout: 20_000 }) as T;
        } finally {
          if (import.meta.dev) performance.measure("studio:" + resource, { start });
        }
      }, force);
      if (sequence === id && key.value === current) {
        changed = false;
        data.value = result;
        error.value = undefined;
      }
    } catch (cause) {
      if (sequence === id && key.value === current) {
        if (!canKeepList(cause)) data.value = undefined;
        error.value = cause;
      }
    } finally {
      if (sequence === id) {
        pending.value = false;
        refreshing.value = false;
      }
    }
  }

  let mounted = false;
  let changed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = cache.listen(names => {
    if (!names.includes(resource)) return;
    changed = true;
    sequence++;
    pending.value = data.value === undefined;
    refreshing.value = !pending.value;
    clearTimeout(timer);
    timer = setTimeout(revalidate, 150);
  });
  const revalidate = () => {
    if (!mounted || document.hidden || (!changed && (pending.value || refreshing.value))) return;
    void load(changed, true);
  };
  watch(key, () => { if (mounted) void load(); });
  onMounted(() => {
    mounted = true;
    void load();
    window.addEventListener("focus", revalidate);
    document.addEventListener("visibilitychange", revalidate);
  });
  onBeforeUnmount(() => {
    mounted = false;
    stop();
    clearTimeout(timer);
    sequence++;
    window.removeEventListener("focus", revalidate);
    document.removeEventListener("visibilitychange", revalidate);
  });

  return { data, status, error, pending, refreshing, stale, refresh: () => load(true, true), reload: () => load(true) };
}
