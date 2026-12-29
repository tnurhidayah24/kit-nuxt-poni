<template>
  <details class="group rounded-xl border border-slate-200/80 bg-white text-sm transition-colors dark:border-slate-700/70 dark:bg-[#111519]" @toggle="toggle">
    <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium text-slate-700 select-none hover:text-slate-900 dark:text-slate-200 dark:hover:text-white">
      <span>{{ $t("editorial.history") }}</span>
      <span aria-hidden="true" class="text-xs text-slate-400 transition-transform group-open:rotate-180">▾</span>
    </summary>
    <div class="max-h-96 overflow-auto border-t border-slate-200/80 px-4 py-3 dark:border-slate-700/70" aria-live="polite">
      <p v-if="failed">{{ $t("editorial.failure") }} <button type="button" class="underline" @click="load()">{{ $t("editorial.retry") }}</button></p>
      <template v-if="detail">
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" :disabled="busy" class="underline" @click="detail = null">← {{ $t("editorial.history") }}</button>
          <select v-model="compare" :disabled="busy" :aria-label="$t('workflow.compare')" class="rounded border bg-transparent p-1 dark:bg-[#111519]" @change="compareTo">
            <option value="">{{ $t("workflow.current") }}</option>
            <option v-for="item in rows.filter(r => r.id !== selected)" :key="item.id" :value="item.id">#{{ item.id }} · {{ new Date(item.saved_at).toLocaleString(locale) }}</option>
          </select>
          <button type="button" class="underline" :disabled="busy || locked" @click="restore">{{ $t('workflow.restore') }} #{{ selected }}</button>
        </div>
        <p class="my-2 text-xs">{{ $t("workflow.compare") }} #{{ selected }} → {{ compare ? '#' + compare : $t("workflow.current") }}</p>
        <template v-if="!busy && !failed">
          <p v-if="!diff.length">{{ $t("workflow.same") }}</p>
          <pre v-for="(line,i) in diff" :key="i" class="whitespace-pre-wrap break-all px-2"
            :class="line.sign === '-' ? 'bg-red-500/10 text-red-700 dark:text-red-300' : 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'">{{ line.sign }} {{ line.text }}</pre>
        </template>
        <details class="mt-3"><summary class="cursor-pointer">{{ $t('workflow.full') }} #{{ selected }}</summary>
          <pre class="whitespace-pre-wrap break-all">{{ revisionLines(detail).join("\n") }}</pre>
        </details>
      </template>
      <template v-else>
        <button v-for="row in rows" :key="row.id" type="button" class="block py-1 hover:underline" :disabled="busy" @click="load(row.id)">
          {{ new Date(row.saved_at).toLocaleString(locale) }} · {{ row.editor || $t("posts.unknownAuthor") }}
        </button>
        <button v-if="more" type="button" :disabled="busy" class="underline" @click="load(undefined, rows.at(-1)?.id)">{{ $t("editorial.more") }}</button>
        <p v-if="!busy && !rows.length && !failed">{{ $t("editorial.empty") }}</p>
      </template>
      <p v-if="busy">…</p>
    </div>
  </details>
</template>

<script setup lang="ts">
import { diffLines, revisionLines, type Revision as Snapshot } from "#shared/utils/editor-history";
interface Revision { id: string; editor: string | null; saved_at: string; snapshot: string | null }
const props = defineProps<{ id: string; current: Snapshot; locked: boolean }>();
const emit = defineEmits<{ restore: [value: Snapshot, revision: string] }>();
const { locale, t } = useI18n();
const rows = ref<Revision[]>([]);
const busy = ref(false);
const more = ref(false);
const failed = ref(false);
const selected = ref("");
const compare = ref("");
const detail = shallowRef<Snapshot | null>(null);
const other = shallowRef<Snapshot | null>(null);
const diff = computed(() => detail.value
  ? diffLines(revisionLines(detail.value), revisionLines(other.value ?? props.current)) : []);
const { confirmAction } = useUnsavedPostChanges();
async function restore() {
  const snapshot = detail.value;
  const revision = selected.value;
  if (!snapshot || busy.value || props.locked) return;
  if (!(await confirmAction(t("workflow.restoreConfirm")))) return;
  if (snapshot === detail.value && revision === selected.value && !busy.value && !props.locked) {
    emit("restore", snapshot, revision);
  }
}
async function compareTo() {
  other.value = null;
  failed.value = false;
  if (!compare.value) return;
  await load(compare.value, undefined, true);
}

function toggle(event: Event) {
  if ((event.target as HTMLDetailsElement).open) load();
}

async function load(revision?: string, before?: string, comparing = false) {
  if (busy.value) return;
  busy.value = true;
  failed.value = false;
  if (!comparing) { detail.value = null; compare.value = ""; other.value = null; }
  try {
    const result = await $fetch<Revision[]>("/api/posts/" + props.id + "/revisions", { query: { revision, before } });
    if (revision) {
      if (!result[0]?.snapshot) throw new Error("Missing revision");
      const snapshot = JSON.parse(result[0].snapshot) as Snapshot;
      if (comparing) other.value = snapshot;
      else { selected.value = revision; detail.value = snapshot; }
    } else {
      rows.value = before ? [...rows.value, ...result] : result;
      more.value = result.length === 20;
    }
  } catch { failed.value = true; }
  finally { busy.value = false; }
}
</script>
