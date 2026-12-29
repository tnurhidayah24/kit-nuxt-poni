<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <AppTitlePage
        :eyebrow="$t('users.path')"
        :title="$t('users.title')"
        :description="$t('users.description')"
      />

      <div class="flex items-center justify-center gap-x-5">
        <AppCountTip v-if="refreshing || status === 'pending'">
          {{ $t("common.loading") }}
        </AppCountTip>
        <AppCountTip v-else-if="data">
          {{ $t("users.count", { count: formatCount(totalUsers) }) }}
        </AppCountTip>
      </div>
    </header>
    <UserManager ref="manager" @saved="reload" />

    <section class="mt-8" :aria-label="$t('users.list')">
      <div
        class="flex flex-col gap-3 pb-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div class="relative w-full min-w-0 lg:flex-1">
          <DataFilter
            v-model="activeFilter"
            :options="filterOptions"
            :label="$t('users.filter')"
            scrollable
            class="pr-8"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-white to-transparent dark:from-[#111519]"
          />
        </div>
      </div>

      <div v-if="status === 'pending'" class="pt-4">
        <AppSkeletonList :count="5" :aria-label="$t('users.loading')" />
      </div>

      <AppLoadNotice v-if="error" class="mt-4" :message="$t('users.error')"
        :stale="stale" :busy="refreshing" @retry="refresh" />

      <div v-if="data" class="min-w-0">
        <template v-if="users.length > 0">
          <!-- Desktop table header -->
          <div
            class="hidden border-b border-slate-200 py-3 text-xs font-semibold tracking-wide text-slate-500 xl:grid xl:grid-cols-[minmax(0,1fr)_8.5rem_11.5rem_9.5rem_9.5rem] xl:items-center xl:gap-4 dark:border-slate-800 dark:text-slate-400"
          >
            <span>{{ $t("users.columns.user") }}</span>
            <span>{{ $t("users.columns.role") }}</span>
            <span>{{ $t("users.columns.methods") }}</span>
            <span>{{ $t("common.status") }}</span>
            <span>{{ $t("users.columns.joined") }}</span>
          </div>

          <div class="divide-y divide-slate-200 dark:divide-slate-800">
            <article
              v-for="user in users"
              :key="user.id"
              class="grid grid-cols-1 gap-3 py-4 transition-colors xl:grid-cols-[minmax(0,1fr)_8.5rem_11.5rem_9.5rem_9.5rem] xl:items-center xl:gap-4"
            >
              <!-- User identity -->
              <div class="flex min-w-0 items-center gap-3">
                <div
                  aria-hidden="true"
                  class="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-primary dark:bg-slate-800 dark:text-slate-200"
                >
                  {{ getInitial(user.display_name || user.email) }}
                </div>
                <div class="min-w-0">
                  <p
                    class="truncate text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {{ user.display_name }}
                  </p>
                  <p class="truncate text-xs text-slate-500 dark:text-slate-400">
                    {{ user.email }}
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{ $t("accountAccess.last") }} · {{ user.last_login_at ? formatDate(user.last_login_at) : $t("accountAccess.unknown") }}
                  </p>
                  <div v-if="user.role === 'user'" class="flex flex-wrap gap-2 text-xs">
                    <button class="underline" @click="manager?.open(user)">{{ $t("management.manage") }}</button>
                    <span v-if="user.disabled_at" class="text-red-600 dark:text-red-400">{{ $t("management.disabled") }}</span>
                  </div>
                </div>
              </div>

              <!-- Role -->
              <div class="flex items-center gap-2 xl:block">
                <span class="text-xs text-slate-400 xl:hidden">
                  {{ $t("users.columns.role") }}:
                </span>
                <span
                  class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                  :class="
                    user.role === 'admin'
                      ? 'bg-secondary/10 text-secondary'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  "
                >
                  {{
                    user.role === "admin"
                      ? $t("users.roles.admin")
                      : $t("users.roles.user")
                  }}
                </span>
              </div>

              <!-- Login methods -->
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  v-if="user.has_password"
                  class="inline-flex items-center rounded-md border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {{ $t("users.methods.password") }}
                </span>
                <span
                  v-for="provider in user.providers"
                  :key="provider"
                  class="inline-flex items-center rounded-md border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600 capitalize dark:border-slate-700 dark:text-slate-300"
                >
                  {{ provider }}
                </span>
                <span
                  v-if="!user.has_password && user.providers.length === 0"
                  class="text-xs text-slate-400 dark:text-slate-500"
                >
                  -
                </span>
              </div>

              <!-- Verification status -->
              <div class="flex items-center gap-2 xl:block">
                <span class="text-xs text-slate-400 xl:hidden">
                  {{ $t("common.status") }}:
                </span>
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                  :class="
                    user.email_verified
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                  "
                >
                  <span
                    aria-hidden="true"
                    class="size-1.5 rounded-full"
                    :class="
                      user.email_verified ? 'bg-emerald-500' : 'bg-amber-500'
                    "
                  />
                  {{
                    user.email_verified
                      ? $t("users.status.verified")
                      : $t("users.status.unverified")
                  }}
                </span>
              </div>

              <!-- Joined date -->
              <div
                class="flex items-center gap-2 text-xs text-slate-500 xl:block dark:text-slate-400"
              >
                <span class="text-slate-400 xl:hidden">
                  {{ $t("users.columns.joined") }}:
                </span>
                <time :datetime="user.created_at">
                  {{ formatDate(user.created_at) }}
                </time>
              </div>
            </article>
          </div>

          <div class="pt-3">
            <DataPagination
              v-model:page="currentPage"
              v-model:page-size="pageSize"
              :total="totalUsers"
              :item-label="$t('users.item', totalUsers)"
            />
          </div>
        </template>

        <DataEmpty
          v-else
          :title="emptyState.title"
          :description="emptyState.description"
        >
          <template #icon>
            <SvgIconSearch v-if="isSearching" class="h-7 w-7 fill-slate-400" />
            <SvgIconInbox v-else class="h-7 w-7" />
          </template>
        </DataEmpty>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { useListLocation } from "~/composables/useListLocation";
import AppLoadNotice from "~/components/app/load-notice.vue";
import { useStudioList } from "~/composables/useStudioList";
import type {
  UserFilterValue,
  UserListItem,
  UserListResponse,
} from "#shared/types/user";

definePageMeta({
  layout: "default",
});

const { t, locale, n: formatCount } = useI18n();
const { searchQuery } = useDataSearch();

useHead({
  title: () => `${t("users.title")} - Studio CMS`,
});

const activeFilter = ref<UserFilterValue>("all");
const currentPage = ref(1);
const pageSize = ref(10);
const debouncedSearch = useListLocation(
  { filter: activeFilter, page: currentPage, size: pageSize },
  { filter: ["all", "admin", "user", "verified", "unverified", "disabled"], size: ["5", "10", "20", "50"] },
  searchQuery, true,
);

import UserManager from "~/components/management/UserManager.vue";
const manager = ref<InstanceType<typeof UserManager>>();

const queryParams = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  filter: activeFilter.value,
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
}));

const { data, status, error, refresh, reload, stale, refreshing } = useStudioList<UserListResponse>("users", queryParams);

const users = computed<UserListItem[]>(() => data.value?.items ?? []);
const totalUsers = computed(() => data.value?.total ?? 0);
const isSearching = computed(() => debouncedSearch.value.length > 0);

const emptyCounts: Record<UserFilterValue, number> = {
  all: 0,
  admin: 0,
  user: 0,
  verified: 0,
  unverified: 0,
  disabled: 0,
};

const filterCounts = computed<Record<UserFilterValue, number>>(
  () => data.value?.counts ?? emptyCounts,
);

const filterOptions = computed(() => [
  {
    label: `${t("common.all")} (${data.value ? formatCount(filterCounts.value.all) : "—"})`,
    value: "all",
  },
  {
    label: `${t("users.roles.admin")} (${data.value ? formatCount(filterCounts.value.admin) : "—"})`,
    value: "admin",
  },
  {
    label: `${t("users.roles.user")} (${data.value ? formatCount(filterCounts.value.user) : "—"})`,
    value: "user",
  },
  {
    label: `${t("users.status.verified")} (${data.value ? formatCount(filterCounts.value.verified) : "—"})`,
    value: "verified",
  },
  {
    label: `${t("users.status.unverified")} (${data.value ? formatCount(filterCounts.value.unverified) : "—"})`,
    value: "unverified",
  },
  {
    label: t("management.disabled") + " (" + (data.value ? formatCount(filterCounts.value.disabled) : "—") + ")",
    value: "disabled",
  },
]);

const emptyState = computed(() => {
  if (isSearching.value) {
    return {
      title: t("users.emptySearch.title"),
      description: t("users.emptySearch.description", {
        query: debouncedSearch.value,
      }),
    };
  }
  return {
    title: t("users.empty.title"),
    description: t("users.empty.description"),
  };
});

watch(data, (result) => {
  if (!result) return;
  const lastPage = Math.max(1, result.totalPages);
  if (currentPage.value > lastPage) {
    currentPage.value = lastPage;
  }
});

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(locale.value === "id" ? "id-ID" : "en-US", {
    dateStyle: "medium",
  }).format(new Date(value));
}
</script>
