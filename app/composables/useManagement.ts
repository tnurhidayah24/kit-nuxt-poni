import { useStudioLists } from "~/stores/studioLists";
import type { StudioResource } from "#shared/utils/studio-cache";

export function useManagement(dirty: () => boolean, reload: () => void, ...resources: StudioResource[]) {
  const { t } = useI18n();
  const { request, notify } = useStudioFeedback();
  const { confirmAction } = useUnsavedPostChanges();
  const lists = useStudioLists();
  const visible = ref(false);
  const busy = ref(false);
  const error = ref("");
  useStudioGuard(() => visible.value && dirty(), () => busy.value);

  async function close() {
    if (!busy.value && (!dirty() || await confirmAction(t("management.discard")))) visible.value = false;
  }
  async function submit(url: string, body: Record<string, unknown>) {
    if (busy.value) return;
    busy.value = true;
    error.value = "";
    try {
      await request(url, { method: "POST", body });
      visible.value = false;
      notify(t("management.saved"));
    } catch (cause) {
      const status = (cause as { status?: number }).status;
      error.value = status === 409 || status === 404 ? t(resources.includes("users") ? "accountAccess.userConflict" : "management.conflict") : t("studio.failed");
      if (status !== 409 && status !== 404) return;
    } finally {
      busy.value = false;
    }
    lists.invalidate(...resources);
    reload();
  }
  return { confirmAction, visible, busy, error, close, submit, request, t };
}
