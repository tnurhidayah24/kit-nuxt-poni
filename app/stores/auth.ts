import { useStudioLists } from "~/stores/studioLists";

type AuthStatus =
  | "unknown"
  | "checking"
  | "authorized"
  | "unauthenticated"
  | "unavailable";

type AuthError =
  | "configuration"
  | "oauth"
  | "session"
  | "logout"
  | "invalidCredentials"
  | "missingCredentials"
  | "unauthorized"
  | null;

export const useAuthStore = defineStore("auth", () => {
  const lists = useStudioLists();
  const status = ref<AuthStatus>("authorized");
  const role = ref<string | null>("admin");
  const displayName = ref<string>("Admin Demo");
  const isLoading = ref(false);
  const loadingMethod = ref<"email" | "github" | "google" | null>(null);
  const error = ref<AuthError>(null);

  const isAuthorized = computed(() => status.value === "authorized");

  async function initialize(force = false) {
    if (!force && status.value !== "unknown") return;
    status.value = "authorized";
    role.value = "admin";
    error.value = null;
  }

  function setAuthorization(authorized: boolean, nextRole?: string | null) {
    if (!authorized || role.value !== nextRole) lists.invalidate();
    status.value = authorized ? "authorized" : "unauthenticated";
    role.value = authorized ? (nextRole ?? role.value) : null;
  }

  async function signInWithEmail(email: string, password: string) {
    if (isLoading.value) return false;
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password) {
      error.value = "missingCredentials";
      return false;
    }

    isLoading.value = true;
    loadingMethod.value = "email";
    error.value = null;

    try {
      lists.sessionChanged();
      status.value = "authorized";
      role.value = "admin";
      return true;
    } finally {
      isLoading.value = false;
      loadingMethod.value = null;
    }
  }

  function signInWithProvider(provider: "github" | "google") {
    if (isLoading.value) return false;
    isLoading.value = true;
    loadingMethod.value = provider;
    error.value = null;
    lists.sessionChanged();
    status.value = "authorized";
    role.value = "admin";
    isLoading.value = false;
    loadingMethod.value = null;
    return true;
  }

  async function signOut() {
    if (isLoading.value) return false;
    isLoading.value = true;
    loadingMethod.value = null;
    error.value = null;

    try {
      lists.sessionChanged();
      status.value = "unauthenticated";
      role.value = null;
      return true;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    status,
    role,
    displayName,
    isLoading,
    loadingMethod,
    error,
    isAuthorized,
    initialize,
    setAuthorization,
    signInWithEmail,
    signInWithProvider,
    signOut,
  };
});
