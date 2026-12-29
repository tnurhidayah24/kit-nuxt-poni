<template>
  <details class="group rounded-xl border border-slate-200/80 bg-white text-sm transition-colors dark:border-slate-700/70 dark:bg-[#111519]" @toggle="toggle">
    <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium text-slate-700 select-none hover:text-slate-900 dark:text-slate-200 dark:hover:text-white">
      <span>{{ $t("workflow.activity") }}</span>
      <span aria-hidden="true" class="text-xs text-slate-400 transition-transform group-open:rotate-180">▾</span>
    </summary>
    <div class="max-h-72 overflow-auto border-t border-slate-200/80 px-4 py-3 dark:border-slate-700/70" aria-live="polite">
      <p v-if="failed">{{ $t("workflow.failed") }}
        <button type="button" class="underline" @click="load()">{{ $t("editorial.retry") }}</button>
      </p>
      <p v-if="!busy && !failed && !events.length">{{ $t("workflow.empty") }}</p>
      <div v-for="entry in events" :key="entry.id" class="flex flex-wrap gap-x-3 py-1">
        <time :datetime="entry.occurred_at">{{ new Date(entry.occurred_at).toLocaleString(locale) }}</time>
        <strong>{{ entry.actor || $t("posts.unknownAuthor") }}</strong>
        <span v-if="entry.actor_type" class="text-xs">{{ entry.actor_type }}</span>
        <span>{{ entry.changes.map(change => $t('workflow.events.' + change)).join(', ') }}</span>
        <span v-if="entry.changes.includes('owner')">{{ entry.previous_owner || '—' }} → {{ entry.next_owner || '—' }}</span>
      </div>
      <button v-if="more" type="button" :disabled="busy" class="underline" @click="load(events.at(-1)?.id)">{{ $t("workflow.more") }}</button>
      <p v-if="busy">…</p>
    </div>
  </details>
</template>

<script setup lang="ts">
type Entry = {
  id: string; occurred_at: string; actor: string | null; actor_type: string | null; changes: string[];
  previous_owner: string | null; next_owner: string | null;
};
const props = defineProps<{ id: string }>();
const { locale } = useI18n();
const { request } = useStudioFeedback();
const events = ref<Entry[]>([]);
const busy = ref(false);
const failed = ref(false);
const more = ref(false);
function toggle(event: Event) {
  if ((event.target as HTMLDetailsElement).open) load();
}
async function load(before?: string) {
  if (busy.value) return;
  busy.value = true;
  failed.value = false;
  try {
    const { result } = await request<{ result: Entry[] }>("/api/posts/workflow", {
      method: "POST", body: { action: "activity", id: props.id, before },
    });
    events.value = before ? [...events.value, ...result] : result;
    more.value = result.length === 20;
  } catch { failed.value = true; }
  finally { busy.value = false; }
}
</script>
