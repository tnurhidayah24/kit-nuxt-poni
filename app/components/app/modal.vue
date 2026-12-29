<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="model"
        class="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4"
        @click.self="close"
        @keydown.esc.stop="close"
        @keydown.tab="trapTab"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-label="title || $t('common.confirm')"
          :aria-describedby="description ? descriptionId : undefined"
          :aria-busy="busy"
          tabindex="-1"
          class="flex w-full max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white outline-none dark:border-slate-700 dark:bg-[#111519]"
          :class="[sizes[size ?? 'md'], flush ? 'p-0' : 'p-4 sm:p-6']"
        >
          <!-- Header -->
          <div
            class="flex shrink-0 items-start justify-between gap-4"
            :class="{
              'border-b border-slate-200 p-6 dark:border-slate-700': flush,
            }"
          >
            <div class="min-w-0 wrap-anywhere">
              <h2
                v-if="title"
                class="text-lg font-semibold text-primary dark:text-white"
              >
                {{ title }}
              </h2>

              <p
                v-if="description"
                :id="descriptionId"
                class="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400"
              >
                {{ description }}
              </p>
            </div>

            <button
              type="button"
              :disabled="busy"
              :aria-label="$t('common.close')"
              class="shrink-0 cursor-pointer p-1 text-slate-500 transition hover:text-primary dark:text-slate-400 dark:hover:text-white"
              @click="close"
            >
              <SvgIconX class="h-4 w-4" />
            </button>
          </div>

          <!-- Content -->
          <div
            v-if="$slots.default"
            class="flex min-h-0 flex-col overflow-y-auto"
            :class="{ 'mt-5': !flush, 'modal-content-hide-scrollbar': hideContentScrollbar }"
            :tabindex="hideContentScrollbar ? 0 : undefined"
          >
            <slot />
          </div>

          <!-- Footer -->
          <div
            v-if="$slots.footer"
            class="shrink-0"
            :class="
              flush
                ? 'border-t border-slate-200 px-6 py-3 dark:border-slate-700'
                : 'mt-5 flex flex-wrap items-center justify-end gap-2'
            "
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts" setup>
const props = defineProps<{
  busy?: boolean;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  flush?: boolean;
  hideContentScrollbar?: boolean;
}>();

const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-5xl",
  full: "max-w-7xl",
};

const model = defineModel<boolean>();
const panel = ref<HTMLDivElement | null>(null);

const descriptionId = useId();
const trapTab = useDialogFocus(panel);

function close() {
  if (!props.busy) model.value = false;
}
</script>

<style scoped>
[role="dialog"] :deep(:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
@media (max-height: 28rem) {
  [role="dialog"] { overflow-y: auto; }
  [role="dialog"] > div { flex-shrink: 0; }
}

@media (forced-colors: none) {
  .modal-content-hide-scrollbar {
    scrollbar-width: none;
  }

  .modal-content-hide-scrollbar::-webkit-scrollbar {
    display: none;
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.15s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
