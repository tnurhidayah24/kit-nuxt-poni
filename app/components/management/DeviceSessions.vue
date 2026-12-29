<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-800 dark:bg-[#181d23]">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-base font-semibold">{{ t("accountAccess.sessions") }}</h2>
      <button class="text-xs underline" :disabled="pending || busy" @click="refresh()">{{ t("settings.actions.reload") }}</button>
    </div>
    <p v-if="error" role="alert" class="mt-3">{{ t("studio.failed") }}</p>
    <p v-else-if="pending" class="mt-3">{{ t("common.loading") }}</p>
    <ul v-else class="mt-3 max-h-72 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-700">
      <li v-for="item in data" :key="item.id" class="flex flex-wrap items-center justify-between gap-3 py-3">
        <div>
          <strong>{{ item.device || t("accountAccess.unknown") }}</strong>
          <p class="text-xs text-slate-500 dark:text-slate-400">{{ t("accountAccess.start") }} · {{ stamp(item.started) }}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400">{{ t("accountAccess.expires") }} · {{ stamp(item.expires) }}</p>
        </div>
        <span v-if="item.current" class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{{ t("accountAccess.current") }}</span>
        <button v-else :disabled="busy" class="text-red-600 dark:text-red-400" @click="revoke(item)">{{ t("accountAccess.end") }}</button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
type Device = { id: string; device: string | null; started: string | null; expires: string; current: boolean };
const { t } = useI18n();
const { confirmAction } = useUnsavedPostChanges();
const { request, notify, onResponseError } = useStudioFeedback();
const { formatDate, formatTime } = useStudioDate();
const stamp = (date: string | null) => date ? formatDate(date) + " " + formatTime(date) : t("accountAccess.unknown");
const busy = ref(false);
const { data, error, pending, refresh } = useLazyFetch<Device[]>("/api/auth/sessions", { retry: 0, onResponseError, server: false });
async function revoke(item: Device) {
  if (busy.value || item.current || !await confirmAction(t("accountAccess.confirmEnd", {
    device: item.device || t("accountAccess.unknown"), date: stamp(item.started),
  }))) return;
  busy.value = true;
  try {
    await request("/api/auth/sessions/" + item.id, { method: "DELETE" });
    notify(t("management.saved"));
  } catch {
    notify(t("studio.failed"), "error");
  } finally {
    await refresh();
    busy.value = false;
  }
}
</script>
