<template>
  <div class="min-w-0 space-y-3">
    <!-- Date -->
    <label class="block space-y-1.5">
      <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
        {{ $t('picker.date') }}
      </span>

      <input
        v-model="date"
        type="date"
        class="block w-full min-w-0 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-primary outline-none transition focus:border-slate-400 dark:border-slate-700 dark:text-slate-200 dark:scheme-dark"
        @change="updateModel"
      />
    </label>

    <!-- Time -->
    <label class="block space-y-1.5">
      <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
        {{ $t('picker.time') }}
      </span>

      <input
        v-model="time"
        type="time"
        class="block w-full min-w-0 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-primary outline-none transition focus:border-slate-400 dark:border-slate-700 dark:text-slate-200 dark:scheme-dark"
        @change="updateModel"
      />
    </label>

    <!-- Timezone -->
    <p class="wrap-break-word text-xs text-slate-500 dark:text-slate-400">
      {{ $t('picker.zone') }} {{ timezone || $t('picker.local') }}
    </p>

    <!-- Actions -->
    <div class="flex items-center justify-between gap-2">
      <button
        type="button"
        class="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        @click="setCurrentDate"
      >
        {{ $t('picker.now') }}
      </button>

      <button
        v-if="allowClear"
        type="button"
        class="cursor-pointer rounded-lg px-3 py-1.5 text-xs text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
        @click="clearDate"
      >
        {{ $t('picker.clear') }}
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    allowClear?: boolean;
  }>(),
  {
    allowClear: true,
  },
);

const model = defineModel<string | null>({
  required: true,
});

const date = ref("");
const time = ref("");
const timezone = ref("");

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function syncInputs(value: string | null) {
  if (!value) {
    date.value = "";
    time.value = "";
    return;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    date.value = "";
    time.value = "";
    return;
  }

  date.value = [
    parsed.getFullYear(),
    pad(parsed.getMonth() + 1),
    pad(parsed.getDate()),
  ].join("-");

  time.value = [pad(parsed.getHours()), pad(parsed.getMinutes())].join(":");
}

function updateModel() {
  if (!date.value || !time.value) {
    if (!props.allowClear) {
      syncInputs(model.value);
      return;
    }
    model.value = null;
    return;
  }

  const parsed = new Date(`${date.value}T${time.value}:00`);

  if (Number.isNaN(parsed.getTime())) return;

  model.value = parsed.toISOString();
}

function setCurrentDate() {
  const now = new Date();

  now.setSeconds(0, 0);

  model.value = now.toISOString();

  syncInputs(model.value);
}

function clearDate() {
  if (!props.allowClear) return;
  model.value = null;
  syncInputs(null);
}

onMounted(() => {
  timezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone;

  syncInputs(model.value);
});

watch(model, (value) => {
  syncInputs(value);
});
</script>
