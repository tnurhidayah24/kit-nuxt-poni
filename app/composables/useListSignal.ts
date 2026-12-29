import { useStudioLists } from "~/stores/studioLists";
import type { StudioResource } from "#shared/utils/studio-cache";

// Keep the cursor and unsaved forms intact until the view is safe to reload.
export function useListSignal(resource: StudioResource, blocked: () => boolean, reload: () => void) {
  const lists = useStudioLists();
  let changed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function schedule() {
    if (!changed) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (document.hidden || blocked()) return;
      changed = false;
      reload();
    }, 200);
  }
  const stop = lists.listen(names => {
    if (!names.includes(resource)) return;
    changed = true;
    schedule();
  });
  watch(blocked, schedule);
  onMounted(() => document.addEventListener("visibilitychange", schedule));
  onBeforeUnmount(() => {
    stop();
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", schedule);
  });
}
