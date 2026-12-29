<template>
  <aside
    class="flex flex-row items-center gap-2 bg-white px-4 py-2 select-none dark:bg-[#111519] lg:sticky lg:top-24 lg:h-[calc(100vh-6rem)] lg:w-64 lg:shrink-0 lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-y-auto lg:px-4 lg:pb-6 lg:pt-8"
  >
    <div class="mb-8 hidden flex-col items-center px-2 text-center lg:flex">
      <div class="relative flex size-28 shrink-0 items-center justify-center">
        <div aria-hidden="true" class="story-ring" />
        <span
          class="relative z-10 text-2xl font-bold tracking-tight text-primary dark:text-slate-100"
        >
          {{ adminInitials }}
        </span>
      </div>
      <p
        class="mt-4 text-sm font-semibold text-primary dark:text-slate-100"
      >
        {{ auth.displayName }}
      </p>
      <p
        v-if="roleLabel"
        class="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        {{ roleLabel }}
      </p>
    </div>

    <div class="relative min-w-0 flex-1 lg:w-full lg:flex-none">
      <nav
        :aria-label="$t('nav.menu')"
        class="mobile-scrollbar-hidden flex min-w-0 touch-auto gap-2 overflow-x-auto pr-8 lg:w-full lg:flex-col lg:gap-1 lg:overflow-visible lg:pr-0"
      >
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="localePath(item.to)"
        :aria-current="isActive(item.to) ? 'page' : undefined"
        class="flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors lg:w-full"
        :class="
          isActive(item.to)
            ? 'bg-primary text-white dark:bg-slate-800 dark:text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-primary dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
        "
      >
        <span
          aria-hidden="true"
          class="hidden size-4.5 shrink-0 lg:flex lg:items-center lg:justify-center"
        >
          <svg
            v-if="item.icon === 'dashboard'"
            key="dashboard"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect width="7" height="9" x="3" y="3" rx="1" />
            <rect width="7" height="5" x="14" y="3" rx="1" />
            <rect width="7" height="9" x="14" y="12" rx="1" />
            <rect width="7" height="5" x="3" y="16" rx="1" />
          </svg>
          <svg
            v-else-if="item.icon === 'article'"
            key="article"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            <path d="M10 9H8" />
            <path d="M16 13H8" />
            <path d="M16 17H8" />
          </svg>
          <svg
            v-else-if="item.icon === 'categories'"
            key="categories"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19" />
            <path
              d="M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z"
            />
            <circle cx="6.5" cy="9.5" r=".5" fill="currentColor" />
          </svg>
          <svg
            v-else-if="item.icon === 'media'"
            key="media"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          <svg
            v-else-if="item.icon === 'comment'"
            key="comment"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <svg
            v-else-if="item.icon === 'users'"
            key="users"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <svg
            v-else-if="item.icon === 'settings'"
            key="settings"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </span>
        <span>{{ item.label }}</span>
      </NuxtLink>
      </nav>
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-white to-transparent dark:from-[#111519] lg:hidden"
      />
    </div>

    <button
      v-if="auth.isAuthorized"
      type="button"
      :disabled="auth.isLoading"
      class="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white lg:mt-auto lg:w-full lg:gap-3 lg:py-2.5"
      @click="handleLogout"
    >
      <span
        aria-hidden="true"
        class="hidden size-4.5 shrink-0 lg:flex lg:items-center lg:justify-center"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" x2="9" y1="12" y2="12" />
        </svg>
      </span>
      <span>{{ $t("nav.logout") }}</span>
    </button>
    <NuxtLink
      v-else
      :to="localePath('/login')"
      class="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-primary dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white lg:mt-auto lg:w-full lg:gap-3 lg:py-2.5"
    >
      <span
        aria-hidden="true"
        class="hidden size-4.5 shrink-0 lg:flex lg:items-center lg:justify-center"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <polyline points="10 17 15 12 10 7" />
          <line x1="15" x2="3" y1="12" y2="12" />
        </svg>
      </span>
      <span>{{ $t("nav.login") }}</span>
    </NuxtLink>

    <p
      v-if="auth.error === 'logout'"
      role="alert"
      class="basis-full px-3 text-xs text-red-600 dark:text-red-400 lg:basis-auto"
    >
      {{ $t("auth.errors.logout") }}
    </p>
  </aside>
</template>

<script lang="ts" setup>
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const auth = useAuthStore();
const { confirmLeavingPost, clearDirtyPost } = useUnsavedPostChanges();

const adminInitials = computed(() =>
  auth.displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "AD",
);

const roleLabel = computed(() => {
  if (!auth.role) return "";
  if (auth.role === "admin") return t("nav.administrator");
  return auth.role.charAt(0).toUpperCase() + auth.role.slice(1);
});

const items = computed(() => [
  { to: "/", label: t("nav.overview"), icon: "dashboard" },
  { to: "/posts", label: t("posts.title"), icon: "article" },
  { to: "/category", label: t("categories.title"), icon: "categories" },
  { to: "/media", label: t("media.title"), icon: "media" },
  { to: "/comment", label: t("nav.comments"), icon: "comment" },
  { to: "/users", label: t("nav.users"), icon: "users" },
  { to: "/settings", label: t("nav.settings"), icon: "settings" },
] as const);

function isActive(path: string) {
  return path === "/"
    ? route.path === path
    : route.path === path || route.path.startsWith(`${path}/`);
}

async function handleLogout() {
  if (!(await confirmLeavingPost())) return;

  const signedOut = await auth.signOut();

  if (signedOut) {
    clearDirtyPost();
    await navigateTo(localePath("/login"));
  }
}
</script>

<style scoped>
.story-ring {
  --ring-gap: #fff;
  --portrait-base: var(--color-slate-100);
  --portrait-accent: var(--color-slate-200);
  --inactive-ring: #dbdfe4;
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--inactive-ring);
}

.dark .story-ring {
  --ring-gap: #111519;
  --portrait-base: var(--color-slate-800);
  --portrait-accent: var(--color-slate-700);
  --inactive-ring: var(--color-slate-600);
}

.story-ring::before,
.story-ring::after {
  content: "";
  position: absolute;
  border-radius: inherit;
}

.story-ring::before {
  inset: 3%;
  background: var(--ring-gap);
}

.story-ring::after {
  inset: 5.4%;
  background:
    radial-gradient(
      ellipse at 95% 20%,
      var(--portrait-accent) 22%,
      transparent 22.2%
    ),
    radial-gradient(
      ellipse at 20% 115%,
      var(--portrait-accent) 43%,
      transparent 43.2%
    ),
    var(--portrait-base);
}

.mobile-scrollbar-hidden {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.mobile-scrollbar-hidden::-webkit-scrollbar {
  display: none;
}
</style>
