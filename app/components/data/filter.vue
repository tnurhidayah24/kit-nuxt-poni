<template>
  <div
    class="flex gap-2"
    :class="
      scrollable
        ? 'flex-nowrap overflow-x-auto whitespace-nowrap scrollbar-none [&::-webkit-scrollbar]:hidden'
        : 'flex-wrap'
    "
    role="group"
    :aria-label="label ?? $t('common.filter')"
  >
    <template v-for="option in options" :key="option.value">
      <AppButtonPrimary
        v-if="model === option.value"
        to=""
        type="button"
        :disabled="disabled || option.disabled"
        :aria-pressed="true"
        class="shrink-0 font-medium! disabled:cursor-not-allowed disabled:opacity-50"
        @click="selectOption(option)"
      >
        {{ option.label }}
      </AppButtonPrimary>

      <AppButtonSecondary
        v-else
        to=""
        type="button"
        :disabled="disabled || option.disabled"
        :aria-pressed="false"
        class="shrink-0 font-medium!"
        @click="selectOption(option)"
      >
        {{ option.label }}
      </AppButtonSecondary>
    </template>
  </div>
</template>

<script lang="ts" setup>
interface FilterOption {
  label: string;
  value: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    options: FilterOption[];
    disabled?: boolean;
    label?: string;
    scrollable?: boolean;
  }>(),
  {
    disabled: false,
    scrollable: false,
  },
);

const model = defineModel<string>({
  required: true,
});

function selectOption(option: FilterOption) {
  if (props.disabled || option.disabled) return;

  model.value = option.value;
}
</script>
