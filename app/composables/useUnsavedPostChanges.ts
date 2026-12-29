import { inject, onBeforeUnmount, provide, readonly, ref } from "vue";
import type { InjectionKey } from "vue";

const postExitConfirmationKey: InjectionKey<(message?: string) => Promise<boolean>> =
  Symbol("studio-post-exit-confirmation");

export function providePostExitConfirmation() {
  const prompt = ref("");
  const isOpen = ref(false);
  let resolveRequest: ((confirmed: boolean) => void) | null = null;

  function settle(confirmed: boolean) {
    const resolve = resolveRequest;
    resolveRequest = null;
    isOpen.value = false;
    resolve?.(confirmed);
  }

  function requestConfirmation(message = "") {
    // A second action never inherits the confirmation of the first.
    if (resolveRequest) return Promise.resolve(false);

    return new Promise<boolean>((resolve) => {
      prompt.value = message;
      resolveRequest = resolve;
      isOpen.value = true;
    });
  }

  provide(postExitConfirmationKey, requestConfirmation);
  onBeforeUnmount(() => settle(false));

  return { prompt, isOpen: readonly(isOpen), settle };
}

export function useUnsavedPostChanges() {
  const requestConfirmation = inject(postExitConfirmationKey);
  const dirtyPostPath = useState<string | null>(
    "studio:dirty-post-path",
    () => null,
  );

  const writing = useState("studio:writing", () => false);
  function confirmAction(message: string) {
    return requestConfirmation?.(message) ?? false;
  }

  function setPostDirty(path: string, dirty: boolean) {
    if (dirty) {
      dirtyPostPath.value = path;
    } else if (dirtyPostPath.value === path) {
      dirtyPostPath.value = null;
    }
  }

  function confirmLeavingPost() {
    if (writing.value) return false;
    if (import.meta.server || dirtyPostPath.value === null) return true;
    // Keep edit protection if the modal host is unavailable.
    return requestConfirmation?.() ?? false;
  }

  function clearDirtyPost() {
    dirtyPostPath.value = null;
  }

  return { writing, dirtyPostPath, confirmAction, setPostDirty, confirmLeavingPost, clearDirtyPost };
}
