<template>
  <label
    class="inline-flex shrink-0 cursor-pointer items-center justify-center"
    :class="disabled ? 'cursor-not-allowed opacity-50' : ''"
  >
    <input
      type="checkbox"
      :checked="checked"
      :disabled="disabled"
      :aria-label="ariaLabel"
      class="sr-only"
      @change="emit('change', $event)"
    />
    <span
      aria-hidden="true"
      class="flex size-4 items-center justify-center rounded-[5px] border transition-colors"
      :class="
        checked || indeterminate
          ? 'border-primary bg-primary text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
          : 'border-slate-300 bg-transparent hover:border-slate-400 dark:border-slate-600 dark:hover:border-slate-400'
      "
    >
      <svg
        v-if="indeterminate && !checked"
        class="size-3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      >
        <path d="M5 12h14" />
      </svg>
      <svg
        v-else-if="checked"
        class="size-3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  </label>
</template>

<script lang="ts" setup>
withDefaults(
  defineProps<{
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    ariaLabel?: string;
  }>(),
  {
    checked: false,
    indeterminate: false,
    disabled: false,
    ariaLabel: "",
  },
);

const emit = defineEmits<{
  change: [event: Event];
}>();
</script>
