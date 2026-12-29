<template>
  <AppModal :busy="busy" :model-value="visible" :title="row ? t('management.edit') : t('management.add')" @update:model-value="close">
    <p v-if="row" class="mb-4 break-words text-sm">{{ row.name }} · {{ t("management.links", { total: row.linked }) }}</p>
    <div v-if="merging" class="grid min-h-80 content-start gap-3 text-sm">
      <p>{{ t("management.destination") }}</p>
      <p v-if="loading">{{ t("common.loading") }}</p>
      <AppSelectSearch v-else-if="choices.length" v-model="target" :disabled="busy"
        :options="choices.map(item => ({ value: String(item.id), label: item.name + ' · ' + item.slug }))"
        :placeholder="t('management.destination')" />
      <p v-else-if="!error">{{ t("management.noTarget") }}</p>
      <button class="justify-self-start underline" :disabled="busy" @click="merging = false; error = ''">{{ t("management.back") }}</button>
    </div>
    <form v-else id="category-form" @submit.prevent="save">
      <fieldset :disabled="busy" class="grid min-w-0 gap-3 text-sm">
        <label>{{ t("management.name") }}
          <input v-model="form.name" required maxlength="120" @input="generateSlug" />
        </label>
        <label>Slug
          <input v-model="form.slug" required maxlength="120" @input="manual = true" />
        </label>
        <label>{{ t("management.description") }}
          <textarea v-model="form.description" rows="3" maxlength="500" />
        </label>
        <label>{{ t("management.order") }}
          <input v-model.number="form.sort_order" required type="number" min="0" max="2147483647" />
        </label>
        <label class="flex items-center gap-2">
          <input v-model="form.is_active" type="checkbox" :disabled="!!row?.linked && row.is_active" />
          {{ t("management.active") }}
        </label>
        <small v-if="row?.linked">{{ t("management.inUse") }}</small>
      </fieldset>
    </form>
    <p v-if="error" role="alert" class="mt-3 text-sm text-red-600 dark:text-red-400">{{ error }}</p>
    <template #footer>
      <div class="flex flex-wrap items-center gap-4 text-sm">
        <button v-if="merging" :disabled="busy || !destination" @click="merge">{{ t("management.merge") }}</button>
        <template v-else>
          <button v-if="row && !row.linked" class="text-red-600 dark:text-red-400" :disabled="busy || dirty()" @click="remove">{{ t("management.remove") }}</button>
          <button v-if="row" :disabled="busy || dirty()" @click="startMerge">{{ t("management.merge") }}</button>
          <button type="submit" form="category-form" class="rounded-lg bg-slate-700 px-4 py-2 text-white"
            :disabled="busy || !dirty() || !form.name.trim() || !form.slug.trim()">{{ t("management.save") }}</button>
        </template>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import type { ManagedCategory } from "#shared/types/studio-summary";
import { useManagement } from "~/composables/useManagement";

type Choice = Pick<ManagedCategory, "id" | "name" | "slug" | "version">;
const emit = defineEmits<{ saved: [] }>();
const url = "/api/categories/manage";
const row = shallowRef<ManagedCategory>();
const form = reactive({ name: "", slug: "", description: "", sort_order: 0, is_active: true });
const initial = ref("");
const manual = ref(false);
const merging = ref(false);
const loading = ref(false);
const choices = shallowRef<Choice[]>([]);
const target = ref("");
const destination = computed(() => choices.value.find(item => String(item.id) === target.value));
const dirty = () => JSON.stringify(form) !== initial.value;
const { confirmAction, visible, busy, error, close, submit, request, t } = useManagement(dirty, () => emit("saved"), "categories", "posts");
let sequence = 0;

function open(item?: ManagedCategory) {
  if (busy.value) return;
  sequence++;
  row.value = item;
  Object.assign(form, {
    name: item?.name ?? "", slug: item?.slug ?? "", description: item?.description ?? "",
    sort_order: item?.sort_order ?? 0, is_active: item?.is_active ?? true,
  });
  initial.value = JSON.stringify(form);
  manual.value = !!item;
  merging.value = false;
  error.value = "";
  visible.value = true;
}
function generateSlug(event: Event) {
  if (!manual.value) form.slug = (event.target as HTMLInputElement).value.toLowerCase()
    .normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 120);
}
function save() {
  if (!dirty() || !form.name.trim() || !form.slug.trim()) return;
  const item = row.value;
  return submit(url, {
    ...(item ? { action: "update", id: item.id, version: item.version } : { action: "create" }),
    input: { ...form, name: form.name.trim(), slug: form.slug.trim() },
  });
}
async function remove() {
  const item = row.value;
  if (!item || item.linked || !await confirmAction(t("management.confirmRemove", { name: item.name }))) return;
  return submit(url, { action: "remove", id: item.id, version: item.version });
}
async function startMerge() {
  const current = ++sequence;
  merging.value = loading.value = true;
  error.value = target.value = "";
  choices.value = [];
  try {
    const data = await request<{ result: Choice[] }>(url, { method: "POST", body: { action: "choices" } });
    if (current === sequence) choices.value = data.result.filter(item => item.id !== row.value?.id);
  } catch {
    if (current === sequence) error.value = t("studio.failed");
  } finally {
    if (current === sequence) loading.value = false;
  }
}
async function merge() {
  const item = row.value;
  const to = destination.value;
  if (busy.value || !item || !to || !await confirmAction(t("management.confirmMerge", {
    source: item.name + " (" + item.slug + ")", target: to.name + " (" + to.slug + ")", total: item.linked,
  }))) return;
  if (busy.value || !visible.value || item !== row.value || to !== destination.value) return;
  return submit(url, { action: "merge", id: item.id, version: item.version, linked: item.linked,
    target: to.id, targetVersion: to.version });
}
defineExpose({ open });
</script>

<style scoped>
input:not([type="checkbox"]), textarea {
  display: block;
  width: 100%;
  margin-top: .25rem;
  border: 1px solid #94a3b880;
  background: transparent;
  padding: .5rem;
  border-radius: .5rem;
}
button:disabled { opacity: .5; }
</style>
