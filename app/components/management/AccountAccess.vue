<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-800 dark:bg-[#181d23]">
    <h2 class="text-base font-semibold">{{ t("accountAccess.connections") }}</h2>
    <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t("accountAccess.email") }}</p>
    <button v-if="error" class="mt-3 underline" @click="refresh()">{{ t("settings.actions.reload") }}</button>
    <div v-for="key in keys" :key="key" class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
      <div class="min-w-0">
        <strong>{{ labels[key] }}</strong>
        <p class="break-all text-xs text-slate-500 dark:text-slate-400">
          {{ linked(key)?.email || (pending ? t("common.loading") : data?.[key] ? t("accountAccess.off") : t("accountAccess.unavailable")) }}
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <button v-if="linked(key) && !hasPassword && data?.[key]" :disabled="disabled || busy"
          @click="begin('create-password', key)">{{ t("accountAccess.verify") }}</button>
        <button v-if="linked(key)" :disabled="disabled || busy || (!hasPassword && providers.length < 2)"
          @click="begin('unlink', key)">{{ t("accountAccess.unlink") }}</button>
        <button v-else :disabled="disabled || busy || !data?.[key]" @click="begin('link', key)">{{ t("accountAccess.link") }}</button>
      </div>
    </div>
    <p v-if="disabled" class="mt-3 text-xs">{{ t("accountAccess.finish") }}</p>
    <AppModal :busy="busy" :model-value="opened" :title="title" @update:model-value="close">
      <form class="grid gap-4 text-sm" @submit.prevent="submit">
        <p>{{ t("accountAccess.confirm") }}</p>
        <label v-if="hasPassword && action !== 'create-password'">{{ t("settings.currentPasswordLabel") }}
          <input v-model="password" type="password" required autocomplete="current-password"
            class="mt-1 w-full rounded-lg border border-slate-400 bg-transparent p-2" />
        </label>
        <label v-else-if="action !== 'create-password'">{{ t("accountAccess.method") }}
          <select v-model="provider" class="mt-2 w-full rounded-lg border border-slate-400 p-2 dark:bg-slate-900" required>
            <option v-for="id in usable" :key="id" :value="id">{{ labels[id] }}</option>
          </select>
        </label>
        <p v-if="failure" role="alert" class="text-red-600 dark:text-red-400">{{ failure }}</p>
        <button type="submit" class="rounded-lg bg-slate-700 p-3 text-white" :disabled="busy || disabled || (!hasPassword && !provider)">
          {{ busy ? t("common.loading") : t("common.confirm") }}
        </button>
      </form>
    </AppModal>
  </section>
</template>

<script setup lang="ts">
const keys = ["google", "github"] as const;
type Provider = typeof keys[number];
type Action = "link" | "unlink" | "create-password";
const labels = { google: "Google", github: "GitHub" };
const props = defineProps<{
  providers: { provider: Provider; email: string }[];
  hasPassword: boolean;
  disabled: boolean;
}>();
const { t } = useI18n();
const { request } = useStudioFeedback();
const { data, pending, error, refresh } = useLazyFetch<Record<Provider, boolean>>("/api/auth/providers", { retry: 0 });
const linked = (key: Provider) => props.providers.find(item => item.provider === key);
const usable = computed(() => keys.filter(key => linked(key) && data.value?.[key]));
const action = ref<Action>("link");
const target = ref<Provider>("google");
const provider = ref<Provider>();
const password = ref("");
const busy = ref(false);
const failure = ref("");
const opened = ref(false);
const title = computed(() => t("accountAccess." + (action.value === "create-password" ? "verify" : action.value)) + " · " + labels[target.value]);
function begin(operation: Action, key: Provider) {
  action.value = operation;
  target.value = key;
  provider.value = operation === "create-password" ? key : usable.value[0];
  failure.value = !props.hasPassword && !provider.value ? t("accountAccess.unavailable") : "";
  opened.value = true;
}
function close() {
  if (busy.value) return;
  password.value = "";
  opened.value = false;
}
async function submit() {
  if (busy.value || props.disabled) return;
  busy.value = true;
  failure.value = "";
  try {
    const { url } = await request<{ url: string }>("/api/auth/account", {
      method: "POST", body: { action: action.value, target: target.value, provider: provider.value, password: password.value },
    });
    window.location.assign(url);
  } catch {
    failure.value = t("accountAccess.failed");
    busy.value = false;
  } finally {
    password.value = "";
  }
}
</script>

<style scoped>
button { cursor: pointer; font-weight: 500; }
button:disabled { opacity: .5; cursor: not-allowed; }
</style>
