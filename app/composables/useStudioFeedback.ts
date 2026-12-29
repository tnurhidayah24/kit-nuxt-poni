import { useStudioLists } from "~/stores/studioLists";
import type { InjectionKey } from "vue";
import { sessionAction } from "#shared/utils/studio-navigation";

type Notice = { variant: "success" | "error"; message: string };

export function useStudioFeedback() {
  const notice = useState<Notice | null>("studio:notice", () => null);
  const checkSession = useState("studio:check", () => false);
  const notify = (message: string, variant: Notice["variant"] = "success") => {
    if (message) notice.value = { message, variant };
  };
  function onResponseError({ response }: { response: Response }) {
    if (import.meta.client && response.status === 401) checkSession.value = true;
  }
  const request = $fetch.create({ retry: 0, onResponseError });
  return { notice, notify, request, checkSession, onResponseError };
}

export function useStudioSession() {
  const auth = useAuthStore();
  const lists = useStudioLists();
  const { t } = useI18n();
  const localePath = useLocalePath();
  const router = useRouter();
  const { notice, notify, checkSession } = useStudioFeedback();
  const dirty = useState<string | null>("studio:dirty-post-path", () => null);
  const writing = useState("studio:writing", () => false);
  const expired = ref(false);
  const checking = ref(false);
  const login = computed(() => localePath("/login"));
  const returning = useState<{url: string; y: number} | null>("studio:return", () => null);

  async function verifySession() {
    if (checking.value || router.currentRoute.value.path === login.value) return;
    checking.value = true;
    try {
      const session = await $fetch<{ authorized: boolean; role?: string | null }>(
        "/api/auth/session", { retry: 0, timeout: 10000, cache: "no-store" },
      );
      if (auth.isLoading || router.currentRoute.value.path === login.value) return;
      auth.setAuthorization(session.authorized, session.role);
      const action = sessionAction(session.authorized, Boolean(dirty.value), writing.value);
      expired.value = action !== "continue";
      if (action === "login") await router.replace(login.value);
    } catch {
      notify(t("studio.failed"), "error");
    } finally {
      checking.value = false;
      checkSession.value = false;
    }
  }

  if (import.meta.client) {
    watch(checkSession, needed => { if (needed) void verifySession(); }, { immediate: true });
    watch(() => auth.isAuthorized, ok => {
      if (!ok) returning.value = null;
      else expired.value = false;
    });
    watch(() => router.currentRoute.value.path, path => {
      if (path === login.value) expired.value = false;
    });
    watch(notice, (value, _, cleanup) => {
      if (!value) return;
      const timer = setTimeout(() => { notice.value = null; }, value.variant === "error" ? 9000 : 4500);
      cleanup(() => clearTimeout(timer));
    });
    onMounted(() => lists.connect(() => {
      returning.value = null;
      notice.value = null;
      void verifySession();
    }));
    onBeforeUnmount(lists.disconnect);
    const resume = () => { if (expired.value) void verifySession(); };
    onMounted(() => window.addEventListener("focus", resume));
    onBeforeUnmount(() => window.removeEventListener("focus", resume));
  }
  return { notice, expired, checking, login, verifySession };
}

export const studioSessionKey: InjectionKey<ReturnType<typeof useStudioSession>> =
  Symbol("studio-session");
