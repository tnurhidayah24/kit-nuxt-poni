import type { ShallowRef } from "vue";

// The private server copy and the local fallback never update the public article.
export function useEditorRecovery<T>(options: {
  viewerId?: string;
  id: string;
  dirty: Readonly<Ref<boolean>>;
  version: Ref<string | undefined>;
  snapshot: () => T;
  restore: (value: T) => void;
}) {
  type Copy = { version?: string; value: T };
  const copy: ShallowRef<Copy | null> = shallowRef(null);
  const alternate: ShallowRef<Copy | null> = shallowRef(null);
  function chooseServer() {
    if (alternate.value) copy.value = alternate.value;
    alternate.value = null;
  }
  const failed = ref(false);
  const stored = ref(false);
  const synced = ref(false);
  const remoteError = ref(false);
  const { request } = useStudioFeedback();
  let viewerId: string | undefined;
  let expected: string | null = null;
  let ready = false;
  let blocked = false;
  let queue = Promise.resolve();
  let pending = 0;
  let serverTimer: ReturnType<typeof setTimeout> | undefined;

  function sync(payload: string | null) {
    clearTimeout(serverTimer);
    if (!ready || blocked) return;
    const seq = ++pending;
    synced.value = false;
    queue = queue.then(async () => {
      if (blocked || seq !== pending || (!payload && !expected)) return;
      try {
        const { result } = await request<{ result: { version: string } | null }>("/api/posts/workflow", {
          method: "POST", body: { action: "save", viewerId, slot: options.id, expected, payload },
        });
        expected = result?.version ?? null;
        synced.value = Boolean(payload && seq === pending && options.dirty.value);
        remoteError.value = false;
      } catch (error) {
        if ((error as { statusCode?: number }).statusCode === 409) blocked = true;
        remoteError.value = true;
      }
    });
  }
  let key = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  function discard() {
    clearTimeout(timer);
    alternate.value = null;
    copy.value = null;
    stored.value = false;
    sync(null);
    if (options.dirty.value) flush();
    if (!key) return;
    try { sessionStorage.removeItem(key); } catch { failed.value = true; }
  }

  function flush() {
    clearTimeout(timer);
    if (!key || copy.value || !options.dirty.value || disposed) return;
    try {
      const payload = JSON.stringify({ version: options.version.value, value: options.snapshot() });
      clearTimeout(serverTimer);
      serverTimer = setTimeout(() => sync(payload), 1300);
      sessionStorage.setItem(key, payload);
      stored.value = true;
      failed.value = false;
    } catch { failed.value = true; }
  }

  function recover() {
    if (!copy.value || copy.value.version !== options.version.value || options.dirty.value) return;
    try {
      alternate.value = null;
      options.restore(copy.value.value);
      copy.value = null;
      flush();
    } catch { failed.value = true; }
  }

  onMounted(async () => {
    try {
      const viewer = options.viewerId ?? (await $fetch("/api/auth/session") as { viewerId?: string }).viewerId;
      if (disposed || !viewer) return;
      viewerId = viewer;
      key = "studio:recovery:" + viewer + ":" + options.id;
      window.addEventListener("pagehide", flush);
      try {
        const raw = sessionStorage.getItem(key);
        if (raw) copy.value = JSON.parse(raw);
      } catch { failed.value = true; }
      const { result } = await request<{ result: { version: string; payload: string } | null }>("/api/posts/workflow", {
        method: "POST", body: { action: "load", viewerId, slot: options.id },
      });
      if (disposed) return;
      expected = result?.version ?? null;
      if (result) {
        const remote = JSON.parse(result.payload) as Copy;
        if (copy.value && JSON.stringify(copy.value) !== result.payload) {
          // Never silently replace a newer copy from another device.
          alternate.value = remote;
        } else copy.value = remote;
      }
      ready = true;
      if (!copy.value && options.dirty.value) flush();
    } catch { remoteError.value = true; }
  });

  watch([options.snapshot, options.dirty], () => {
    clearTimeout(timer);
    if (!key || copy.value) return;
    if (!options.dirty.value) return discard();
    stored.value = false;
    synced.value = false;
    clearTimeout(serverTimer);
    timer = setTimeout(flush, 700);
  }, { deep: true });
  onBeforeUnmount(() => {
    if (options.dirty.value && !copy.value && key) {
      // Navigation can happen before debounce or before the server copy loads.
      flush();
      if (ready) sync(JSON.stringify({ version: options.version.value, value: options.snapshot() }));
    }
    disposed = true;
    clearTimeout(serverTimer);
    clearTimeout(timer);
    window.removeEventListener("pagehide", flush);
    if (!copy.value && !options.dirty.value) discard();
  });
  return { copy, alternate, chooseServer, failed, stored, synced, remoteError, recover, discard };
}
