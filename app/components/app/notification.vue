<template>
  <div
    class="flex min-w-0 items-center gap-3 rounded-xl border px-4 py-3 text-sm leading-6"
    :class="alertClass"
  >
    <div
      class="min-w-0 flex-1 wrap-break-word"
      :role="variant === 'error' ? 'alert' : 'status'"
    >
      <slot />
    </div>

    <button
      v-if="dismissible"
      type="button"
      :aria-label="$t('common.dismiss')"
      class="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
      @click="emit('close')"
    >
      <SvgIconX />
    </button>
  </div>
</template>

<script lang="ts" setup>
import type { NotificationVariant } from "#shared/types/notification";

const props = withDefaults(
  defineProps<{
    variant?: NotificationVariant;
    dismissible?: boolean;
  }>(),
  {
    variant: "default",
    dismissible: false,
  },
);

const emit = defineEmits<{
  close: [];
}>();

const variants: Record<NotificationVariant, string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-emerald-200",

  error:
    "border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-200",

  warning:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200",

  info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/70 dark:bg-blue-950/30 dark:text-blue-200",

  default:
    "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-200",
};

const alertClass = computed(() => variants[props.variant] ?? variants.default);
</script>
