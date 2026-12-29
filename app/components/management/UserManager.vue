<template>
  <AppModal :busy="busy" :model-value="visible" :title="t('management.account')" @update:model-value="close">
    <form v-if="user" class="grid gap-4 text-sm" @submit.prevent="act('rename')">
      <p class="break-all">{{ user.email }} · {{ user.disabled_at ? t('management.disabled') : t('management.active') }}</p>
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-white/5">
        <dt>{{ t("accountAccess.joined") }}</dt><dd>{{ stamp(user.created_at) }}</dd>
        <dt>{{ t("accountAccess.last") }}</dt><dd>{{ stamp(user.last_login_at) }}</dd>
        <dt>{{ t("accountAccess.methods") }}</dt>
        <dd>{{ [...user.providers, ...(user.has_password ? [t("accountAccess.password")] : [])].join(", ") || "—" }}</dd>
        <template v-if="user.disabled_at">
          <dt>{{ t("management.disabled") }}</dt><dd>{{ stamp(user.disabled_at) }}</dd>
          <dt>{{ t("accountAccess.reason") }}</dt><dd class="break-all">{{ user.disabled_reason || t("accountAccess.unknown") }}</dd>
        </template>
      </dl>
      <label class="grid gap-1">{{ t("management.name") }}
        <input v-model="name" required maxlength="100" :disabled="busy || !!reason.trim()"
          class="rounded-lg border border-slate-300 bg-transparent p-2 dark:border-slate-700" />
      </label>
      <button class="rounded-lg bg-slate-700 p-2 text-white disabled:opacity-50" :disabled="busy || !name.trim() || !dirty()">
        {{ t("management.save") }}
      </button>
      <label v-if="!user.disabled_at" class="grid gap-1">{{ t("accountAccess.reason") }}
        <textarea v-model="reason" maxlength="300" rows="2" :placeholder="t('accountAccess.reasonHint')"
          :disabled="busy || dirty()" class="rounded-lg border border-slate-300 bg-transparent p-2 dark:border-slate-700" />
      </label>
      <p v-if="error" role="alert" class="text-red-600 dark:text-red-400">{{ error }}</p>
    </form>
    <template #footer>
      <div v-if="user" class="flex flex-wrap gap-4 text-sm">
        <button v-if="!user.disabled_at" :disabled="busy || dirty() || !!reason.trim()" @click="act('revoke')">{{ t("management.revoke") }}</button>
        <button :disabled="busy || dirty() || (!user.disabled_at && !reason.trim())" class="text-red-600 disabled:opacity-50 dark:text-red-400"
          @click="act(user.disabled_at ? 'enable' : 'disable')">
          {{ user.disabled_at ? t("management.enable") : t("management.disable") }}
        </button>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import type { UserListItem } from "#shared/types/user";
import { useManagement } from "~/composables/useManagement";

const emit = defineEmits<{ saved: [] }>();
const user = shallowRef<UserListItem>();
const name = ref("");
const dirty = () => !!user.value && name.value.trim() !== user.value.display_name;
const reason = ref("");
const { formatDate, formatTime } = useStudioDate();
const { confirmAction, visible, busy, error, close, submit, t } = useManagement(() => dirty() || !!reason.value.trim(), () => emit("saved"), "users", "comments");

const stamp = (value: string | null) => value ? formatDate(value) + " " + formatTime(value) : t("accountAccess.unknown");

function open(row: UserListItem) {
  if (row.role !== "user" || busy.value) return;
  reason.value = "";
  user.value = row;
  name.value = row.display_name;
  error.value = "";
  visible.value = true;
}
async function act(action: "rename" | "revoke" | "disable" | "enable") {
  const row = user.value;
  if (!row || busy.value) return;
  if (action === "rename") {
    if (!name.value.trim() || !dirty()) return;
  } else if (dirty() || (action === "disable" && !reason.value.trim()) || !await confirmAction(t("management.confirm_" + action, { email: row.email }))) return;
  return submit("/api/users/" + row.id, {
    ...(action === "disable" ? { reason: reason.value.trim() } : {}),
    action, version: row.version, ...(action === "rename" ? { name: name.value.trim() } : {}),
  });
}
defineExpose({ open });
</script>
