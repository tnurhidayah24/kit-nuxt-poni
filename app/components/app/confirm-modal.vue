<template>
  <AppModal
    v-model="model"
    :title="title"
    :description="description"
    :size="size"
    :busy="loading"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>

    <template #footer>
      <AppButtonSecondary
        to=""
        type="button"
        :disabled="loading"
        @click="cancel"
      >
        {{ cancelLabel ?? $t('common.cancel') }}
      </AppButtonSecondary>

      <button
        type="button"
        :disabled="disabled || loading"
        :aria-busy="loading"
        class="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        :class="confirmClass"
        @click="confirm"
      >
        <svg
          v-if="loading"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          class="h-4 w-4 animate-spin"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
            class="opacity-25"
          />
          <path
            fill="currentColor"
            class="opacity-75"
            d="M12 2a10 10 0 0 1 10 10h-4a6 6 0 0 0-6-6V2Z"
          />
        </svg>

        {{ loading ? loadingLabel ?? $t('common.processing') : confirmLabel ?? $t('common.confirm') }}
      </button>
    </template>
  </AppModal>
</template>

<script lang="ts" setup>
type ConfirmVariant = "default" | "danger" | "warning" | "success";

type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    variant?: ConfirmVariant;
    size?: ModalSize;
    confirmLabel?: string;
    cancelLabel?: string;
    loadingLabel?: string;
    loading?: boolean;
    disabled?: boolean;
  }>(),
  {
    variant: "default",
    size: "md",
    loading: false,
    disabled: false,
  },
);

const model = defineModel<boolean>({
  required: true,
});

const emit = defineEmits<{
  confirm: [];
}>();

const variants: Record<ConfirmVariant, string> = {
  default: "bg-primary hover:bg-slate-700 dark:hover:bg-slate-600",

  danger: "bg-rose-600 hover:bg-rose-700",

  warning: "bg-amber-700 hover:bg-amber-800",

  success: "bg-emerald-700 hover:bg-emerald-800",
};

const confirmClass = computed(
  () => variants[props.variant] ?? variants.default,
);

function cancel() {
  if (props.loading) return;

  model.value = false;
}

function confirm() {
  if (!model.value || props.disabled || props.loading) return;

  emit("confirm");
}
</script>
