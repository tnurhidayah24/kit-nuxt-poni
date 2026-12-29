<template>
  <span
    class="shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
    :class="badgeClass"
  >
    <slot />
  </span>
</template>

<script lang="ts" setup>
type BadgeVariant =
  | "default"
  | "warning"
  | "success"
  | "info"
  | "accent"
  | "danger"
  | "muted";

const props = withDefaults(
  defineProps<{
    variant?: BadgeVariant;
  }>(),
  {
    variant: "default",
  },
);

const variants: Record<BadgeVariant, string> = {
  default:
    "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-200",

  warning:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200",

  success:
    "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200",

  info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200",

  accent:
    "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200",

  danger:
    "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200",

  muted:
    "border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-400",
};

const badgeClass = computed(() => variants[props.variant] ?? variants.default);
</script>
