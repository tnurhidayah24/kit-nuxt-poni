import { affectedLists, createStudioCache, validListSignal, type StudioResource } from "#shared/utils/studio-cache";

export const useStudioLists = defineStore("studioLists", () => {
  // Per Pinia instance, never serialized into the SSR payload or browser storage.
  const cache = createStudioCache();
  // Only the resource names cross tabs. Each tab re-reads with its own session.
  let channel: BroadcastChannel | undefined;
  const listeners = new Set<(names: StudioResource[]) => void>();
  function listen(listener: (names: StudioResource[]) => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }

  function connect(sessionChanged: () => void) {
    if (typeof BroadcastChannel === "undefined") return;
    try {
      channel = new BroadcastChannel("poni:lists:v1");
    } catch { return; }
    channel.onmessage = ({ data }) => {
      if (data === "session") {
        cache.invalidate();
        sessionChanged();
      } else if (validListSignal(data)) {
        cache.invalidate(...data);
        for (const listener of listeners) listener(affectedLists(data));
      }
    };
  }

  function disconnect() {
    channel?.close();
    channel = undefined;
  }

  function invalidate(...resources: StudioResource[]) {
    cache.invalidate(...resources);
    if (resources.length) channel?.postMessage(resources);
  }

  function sessionChanged() {
    cache.invalidate();
    channel?.postMessage("session");
  }

  return { read: cache.read, peek: cache.peek, invalidate, connect, disconnect, listen, sessionChanged };
});
