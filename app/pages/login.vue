<template>
  <section
    class="my-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-[#181d23] dark:shadow-none"
  >
    <!-- Branding -->
    <div class="flex flex-col items-center text-center">
      <span class="mt-4 text-2xl font-bold tracking-tight text-primary dark:text-white">
        {{ brand.wordmark }}<span class="text-secondary">.</span>
      </span>

      <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {{ $t("auth.subtitle") }}
      </p>
    </div>

    <!-- Divider -->
    <div class="my-8 h-px bg-slate-200 dark:bg-slate-800" />

    <!-- Satu lokasi notifikasi konsisten di atas Email -->
    <div class="mb-4 space-y-2 empty:hidden">
      <AppNotification v-if="errorMessage" variant="error">
        {{ errorMessage }}
      </AppNotification>
      <AppGlobalNotice />
    </div>
    <!-- Authentication -->
    <div class="space-y-5">
      <form class="space-y-4" @submit.prevent="signInWithEmail">
        <div>
          <label
            for="login-email"
            class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {{ $t("auth.emailLabel") }}
          </label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            required
            :disabled="isLoading"
            :placeholder="$t('auth.emailPlaceholder')"
            class="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-colors placeholder:text-slate-400 focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          <label
            for="login-password"
            class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {{ $t("auth.passwordLabel") }}
          </label>
          <div class="relative">
            <input
              id="login-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              autocomplete="current-password"
              required
              :disabled="isLoading"
              :placeholder="$t('auth.passwordPlaceholder')"
              class="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-11 pl-3.5 text-sm text-slate-800 transition-colors placeholder:text-slate-400 focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white dark:placeholder:text-slate-500"
            />
            <button
              type="button"
              :aria-label="
                showPassword
                  ? $t('auth.hidePassword')
                  : $t('auth.showPassword')
              "
              :disabled="isLoading"
              class="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-slate-500 dark:hover:text-slate-300"
              @click="showPassword = !showPassword"
            >
              <svg
                v-if="showPassword"
                xmlns="http://www.w3.org/2000/svg"
                class="h-4.5 w-4.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path
                  d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"
                />
                <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                <path
                  d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"
                />
                <path d="m2 2 20 20" />
              </svg>
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                class="h-4.5 w-4.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path
                  d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
                />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          :aria-busy="isEmailLoading"
          class="flex min-h-12 w-full cursor-pointer select-none items-center justify-center gap-2.5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-600 dark:focus-visible:ring-offset-[#181d23]"
        >
          <SvgIconLoaderCircle
            v-if="isEmailLoading"
            class="h-5 w-5 animate-spin"
          />
          <span>
            {{ isEmailLoading ? $t("auth.signingIn") : $t("auth.signInWithEmail") }}
          </span>
        </button>
      </form>

      <!-- Divider -->
      <div class="flex items-center gap-3">
        <div class="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        <span class="text-xs font-medium text-slate-400 dark:text-slate-500">
          {{ $t("auth.or") }}
        </span>
        <div class="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <div class="space-y-2">
        <button
          type="button"
          :disabled="isGithubDisabled"
          :aria-busy="isGithubLoading"
          :aria-disabled="isGithubDisabled"
          class="flex min-h-12 w-full cursor-pointer select-none items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:bg-slate-800 dark:disabled:hover:bg-slate-900/40 dark:focus-visible:ring-offset-[#181d23]"
          @click="signInWithGithub"
        >
          <SvgIconLoaderCircle
            v-if="isGithubLoading"
            class="h-5 w-5 animate-spin"
          />

          <SvgIconGithub v-else class="h-5 w-5" />

          <span>
            {{
              isGithubLoading
                ? $t("auth.connecting")
                : $t("auth.continueWithGithub")
            }}
          </span>
        </button>

        <button
          type="button"
          :disabled="isLoading"
          :aria-busy="auth.loadingMethod === 'google'"
          class="flex min-h-12 w-full cursor-pointer select-none items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:bg-slate-800 dark:disabled:hover:bg-slate-900/40 dark:focus-visible:ring-offset-[#181d23]"
          @click="auth.signInWithProvider('google')"
        >
          <SvgIconLoaderCircle
            v-if="auth.loadingMethod === 'google'"
            class="h-5 w-5 animate-spin"
          />
          <svg
            v-else
            class="h-5 w-5"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.96 11.96 0 0 0 0 12c0 1.92.46 3.74 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          <span>
            {{ auth.loadingMethod === 'google' ? $t("common.processing") : $t("accountAccess.google") }}
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
const { brand } = useAppConfig();
import AppGlobalNotice from "~/components/app/global-notice.vue";
definePageMeta({
  layout: "login",
});

const route = useRoute();
const auth = useAuthStore();
const localePath = useLocalePath();
const { t } = useI18n();

useHead({
  title: () => `${t("auth.loginTitle")} - ${brand.name}`,
});

const { data: providers, pending: providersPending } = useLazyFetch<{
  github: boolean;
  google: boolean;
}>("/api/auth/providers", {
  default: () => ({ github: false, google: false }),
});

const email = ref("");
const password = ref("");
const showPassword = ref(false);

const isGithubAvailable = computed(() => providers.value?.github === true);
const isLoading = computed(() => auth.isLoading);
const isEmailLoading = computed(
  () => auth.isLoading && auth.loadingMethod === "email",
);
const isGithubLoading = computed(
  () => auth.isLoading && auth.loadingMethod === "github",
);
const isGithubDisabled = computed(
  () => isLoading.value || providersPending.value || !isGithubAvailable.value,
);

const errorMessage = computed(() => {
  if (auth.error) return t(`auth.errors.${auth.error}`);

  const queryError = route.query.authError;

  if (queryError === "unauthorized") return t("auth.errors.unauthorized");
  if (queryError === "setup") return t("auth.errors.configuration");
  if (queryError === "session") return t("auth.errors.session");
  if (queryError === "oauth") return t("auth.errors.oauth");
  if (queryError === "required") return t("auth.errors.required");

  return "";
});

// Clear the redirect lock when the browser restores the login page from bfcache.
function resumeLogin(event: PageTransitionEvent) {
  if (event.persisted && (auth.loadingMethod === "google" || auth.loadingMethod === "github")) {
    auth.loadingMethod = null;
    auth.isLoading = false;
  }
}
onMounted(() => window.addEventListener("pageshow", resumeLogin));
onBeforeUnmount(() => window.removeEventListener("pageshow", resumeLogin));

async function signInWithEmail() {
  const success = await auth.signInWithEmail(email.value, password.value);
  if (success) {
    await navigateTo(localePath("/"), { replace: true });
  }
}

function signInWithGithub() {
  if (isGithubDisabled.value) return;
  auth.signInWithProvider("github");
}
</script>
