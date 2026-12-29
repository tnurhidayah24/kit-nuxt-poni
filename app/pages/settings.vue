<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-3">
      <AppTitlePage
        :eyebrow="$t('settings.eyebrow')"
        :title="$t('settings.title')"
        :description="$t('settings.description')"
      />
      <button
        type="button"
        class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-600"
        :disabled="pending || saving"
        @click="refresh()"
      >
        {{ $t("settings.actions.reload") }}
      </button>
    </header>

    <div class="mt-8 space-y-6">

    <!-- Loading / Error -->
    <div
      v-if="pending"
      class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-[#181d23] dark:text-slate-400"
    >
      <SvgIconLoaderCircle class="h-5 w-5 animate-spin" />
      <span>{{ $t("settings.loading") }}</span>
    </div>

    <div
      v-else-if="loadError || !profile"
      role="alert"
      class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300"
    >
      <span>{{ $t("settings.errors.loadFailed") }}</span>
      <button
        type="button"
        class="cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/40"
        @click="refresh()"
      >
        {{ $t("settings.actions.reload") }}
      </button>
    </div>

    <template v-else>
      <!-- Account Summary -->
      <section
        class="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#181d23]"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">
              {{ profile.display_name }}
            </h2>
            <p class="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {{ profile.email }}
            </p>
          </div>
          <span
            class="inline-flex items-center rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-secondary"
          >
            {{ profile.role }}
          </span>
        </div>

        <div class="mt-4 flex flex-wrap gap-2">
          <span
            class="inline-flex items-center rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {{
              profile.has_password
                ? $t("settings.status.passwordEnabled")
                : $t("settings.status.passwordNotSet")
            }}
          </span>
          <span
            class="inline-flex items-center rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {{
              profile.email_verified
                ? $t("settings.status.emailVerified")
                : $t("settings.status.emailUnverified")
            }}
          </span>
        </div>
      </section>

      <div class="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <div class="space-y-6">
          <!-- Profile Display Name -->
          <section
            class="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#181d23]"
          >
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">
              {{ $t("settings.profile.title") }}
            </h2>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {{ $t("settings.profile.description") }}
            </p>

            <form class="mt-5 space-y-4" @submit.prevent="saveProfile">
              <div>
                <label
                  for="settings-display-name"
                  class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {{ $t("settings.profile.nameLabel") }}
                </label>
                <input
                  id="settings-display-name"
                  v-model="displayName"
                  type="text"
                  minlength="2"
                  maxlength="50"
                  required
                  :disabled="saving"
                  class="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
                />
              </div>

              <div
                v-if="profileError"
                role="alert"
                class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400"
              >
                {{ profileError }}
              </div>

              <button
                type="submit"
                :disabled="saving"
                class="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-600"
              >
                <SvgIconLoaderCircle
                  v-if="isSavingProfile"
                  class="h-4 w-4 animate-spin"
                />
                <span>{{ $t("settings.profile.submit") }}</span>
              </button>
            </form>
          </section>

          <AccountAccess :providers="profile.providers" :has-password="profile.has_password"
            :disabled="saving || nameChanged || passwordChanged" />
          <DeviceSessions />
        </div>

      <!-- Change Password -->
      <section
        class="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#181d23]"
      >
        <h2 class="text-base font-semibold text-slate-900 dark:text-white">
          {{ profile.has_password ? t("settings.password.title") : t("accountAccess.first") }}
        </h2>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {{ profile.has_password ? t("settings.password.description") : t("accountAccess.firstHint") }}
        </p>

        <p v-if="!profile.has_password && !verified" class="mt-3 text-sm">{{ t("accountAccess.proof") }}</p>
        <form v-else class="mt-5 space-y-4" @submit.prevent="savePassword">
          <div v-if="profile.has_password">
            <label
              for="settings-current-password"
              class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {{ $t("settings.currentPasswordLabel") }}
            </label>
            <input
              id="settings-current-password"
              v-model="currentPassword"
              type="password"
              autocomplete="current-password"
              required
              :disabled="saving"
              class="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
            />
          </div>

          <div>
            <label
              for="settings-new-password"
              class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {{ $t("settings.password.newPasswordLabel") }}
            </label>
            <input
              id="settings-new-password"
              v-model="newPassword"
              type="password"
              autocomplete="new-password"
              minlength="15"
              required
              :disabled="saving"
              class="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
            />
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {{ $t("settings.password.hint") }}
            </p>
          </div>

          <div>
            <label
              for="settings-confirm-password"
              class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {{ $t("settings.password.confirmPasswordLabel") }}
            </label>
            <input
              id="settings-confirm-password"
              v-model="confirmPassword"
              type="password"
              autocomplete="new-password"
              minlength="15"
              required
              :disabled="saving"
              class="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-white"
            />
          </div>

          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ $t("settings.revokeNotice") }}
          </p>

          <div
            v-if="passwordError"
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400"
          >
            {{ passwordError }}
          </div>

          <button
            type="submit"
            :disabled="saving"
            class="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-600"
          >
            <SvgIconLoaderCircle
              v-if="isSavingPassword"
              class="h-4 w-4 animate-spin"
            />
            <span>{{ profile.has_password ? t("settings.password.submit") : t("accountAccess.first") }}</span>
          </button>
        </form>
      </section>
      </div>
    </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import AccountAccess from "~/components/management/AccountAccess.vue";
import DeviceSessions from "~/components/management/DeviceSessions.vue";
import { useStudioFeedback } from "~/composables/useStudioFeedback";
import { useStudioGuard } from "~/composables/useStudioGuard";
import { useStudioLists } from "~/stores/studioLists";

const lists = useStudioLists();
interface AuthProfile {
  id: string;
  email: string;
  display_name: string;
  email_verified: boolean;
  providers: { provider: "github" | "google"; email: string; connected_at: string }[];
  role: string;
  has_password: boolean;
}

const { t } = useI18n();
const { request, notify, onResponseError } = useStudioFeedback();
const auth = useAuthStore();
const localePath = useLocalePath();

useHead({
  title: () => `${t("settings.title")} - Studio CMS`,
});

const {
  data: profile,
  pending,
  error: loadError,
  refresh,
} = useLazyFetch<AuthProfile>("/api/auth/profile", { onResponseError, retry: 0 });

const displayName = ref("");
const isSavingProfile = ref(false);
const profileError = ref("");

const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const isSavingPassword = ref(false);
const passwordError = ref("");

const route = useRoute();
const verified = computed(() => profile.value?.providers.find(item => item.provider === route.query.verified)?.provider);
onMounted(() => {
  if (route.query.account === "updated") {
    lists.invalidate("users");
    notify(t("management.saved"));
  } else if (route.query.account === "failed") notify(t("accountAccess.failed"), "error");
  if (route.query.account) void navigateTo(localePath("/settings"), { replace: true });
});

watch(profile, value => {
  if (value) displayName.value = value.display_name;
}, { immediate: true });
const { confirmAction } = useUnsavedPostChanges();
const leaving = ref(false);
const saving = computed(() => isSavingProfile.value || isSavingPassword.value);
const nameChanged = computed(() => Boolean(profile.value && displayName.value !== profile.value.display_name));
const passwordChanged = computed(() => Boolean(currentPassword.value || newPassword.value || confirmPassword.value));
useStudioGuard(
  () => !leaving.value && (nameChanged.value || passwordChanged.value),
  () => !leaving.value && saving.value,
);
for (const field of [profileError, passwordError]) {
  watch(field, message => notify(message, "error"), { flush: "sync" });
}

function getStatusCode(err: unknown): number | undefined {
  return typeof err === "object" && err !== null && "statusCode" in err
    ? Number(err.statusCode)
    : undefined;
}

async function saveProfile() {
  if (saving.value) return;
  isSavingProfile.value = true;
  profileError.value = "";

  try {
    const updated = await request<AuthProfile>("/api/auth/profile", {
      method: "PATCH",
      body: { displayName: displayName.value.trim() },
    });
    lists.invalidate("users", "posts", "comments");
    profile.value = updated;
    displayName.value = updated.display_name;
    notify(t("settings.profile.saved"));
  } catch (err) {
    profileError.value =
      getStatusCode(err) === 400
        ? t("settings.errors.invalidName")
        : t("settings.errors.updateFailed");
  } finally {
    isSavingProfile.value = false;
  }
}

async function savePassword() {
  passwordError.value = "";

  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = t("settings.errors.passwordMismatch");
    return;
  }

  if (Array.from(newPassword.value).length < 15) {
    passwordError.value = t("settings.errors.passwordLength");
    return;
  }

  if (newPassword.value === currentPassword.value) {
    passwordError.value = t("settings.errors.passwordSame");
    return;
  }

  if (saving.value) return;
  if (nameChanged.value &&
      !(await confirmAction(t("studio.discard")))) return;
  isSavingPassword.value = true;

  try {
    await request("/api/auth/change-password", {
      method: "POST",
      body: {
        ...(profile.value?.has_password ? { currentPassword: currentPassword.value } : { provider: verified.value }),
        newPassword: newPassword.value,
        confirmPassword: confirmPassword.value,
      },
    });
    leaving.value = true;
    notify(t("studio.saved"));
    auth.setAuthorization(false, null);
    await navigateTo(localePath("/login"));
  } catch (err) {
    const code = getStatusCode(err);
    if (!profile.value?.has_password) {
      passwordError.value = t("accountAccess.failed");
    } else if (code === 401) {
      passwordError.value = t("settings.errors.wrongPassword");
    } else if (code === 400) {
      passwordError.value = t("settings.errors.passwordLength");
    } else {
      passwordError.value = t("settings.errors.updateFailed");
    }
  } finally {
    isSavingPassword.value = false;
  }
}
</script>
