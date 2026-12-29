export function useStudioGuard(dirty: () => boolean, busy: () => boolean = () => false) {
  const { setPostDirty, confirmLeavingPost, writing } = useUnsavedPostChanges();
  const path = useRoute().path;
  if (import.meta.server) return;
  function warn(event: BeforeUnloadEvent) {
    event.preventDefault();
    event.returnValue = "";
  }
  watch([dirty, busy], ([changed, saving]) => {
    writing.value = saving;
    setPostDirty(path, changed);
    if (changed || saving) window.addEventListener("beforeunload", warn);
    else window.removeEventListener("beforeunload", warn);
  }, { immediate: true, flush: "sync" });
  onBeforeRouteLeave(() => confirmLeavingPost());
  onBeforeUnmount(() => {
    setPostDirty(path, false);
    if (busy()) writing.value = false;
    window.removeEventListener("beforeunload", warn);
  });
}
