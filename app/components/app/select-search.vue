<template>
  <div ref="rootRef" class="relative inline-block min-w-0 max-w-full"
    @keydown="handleKey" @focusout="leave">
    <button
      type="button"
      ref="trigger"
      :aria-controls="isOpen ? listId : undefined"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      :aria-label="ariaLabel || placeholder || $t('common.choose')"
      :disabled="disabled"
      class="inline-flex max-w-full h-10 cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-white/3 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-white/[0.07]"
      :class="buttonClass"
      @click="toggle"
    >
      <span class="flex min-w-0 items-center gap-1.5">
        <slot name="prefix" />
        <span
          v-if="selectedOption?.badge && showBadgeInTrigger"
          class="inline-flex shrink-0 rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        >
          {{ selectedOption.badge }}
        </span>
        <span class="truncate">
          <slot name="label">{{ triggerLabel }}</slot>
        </span>
      </span>

      <svg
        class="size-3.5 shrink-0 text-slate-400 transition-transform dark:text-slate-500"
        :class="isOpen ? 'rotate-180' : ''"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <div
      v-if="isOpen"
      ref="menu"
      class="absolute z-40 mt-1.5 min-w-[min(14rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-[#161b22]"
      :class="[align === 'left' ? 'left-0' : 'right-0', menuClass]"
    >
      <div
        v-if="searchable"
        class="border-b border-slate-200 p-2 dark:border-slate-800"
      >
        <div class="relative">
          <svg
            class="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref="searchInputRef"
            v-model="query"
            type="text"
            :placeholder="searchPlaceholder ?? $t('common.searchHint')"
            class="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pr-2.5 pl-8 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-slate-400 focus:bg-white dark:border-slate-700/80 dark:bg-white/4 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-600 dark:focus:bg-white/[0.07]"
            :aria-label="searchPlaceholder ?? $t('common.searchHint')"
            :aria-controls="listId"
          />
        </div>
      </div>

      <div :id="listId" role="listbox" :aria-label="ariaLabel || placeholder || $t('common.choose')"
        class="max-h-[min(16rem,40dvh)] overflow-y-auto overscroll-contain p-1">
        <button
          v-for="option in filteredOptions"
          :key="option.value"
          type="button"
          role="option"
          tabindex="-1"
          :aria-selected="option.value === modelValue"
          :disabled="option.disabled"
          class="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-40"
          :class="
            option.value === modelValue
              ? 'bg-slate-100 font-medium text-slate-900 dark:bg-white/10 dark:text-white'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/6 dark:hover:text-white'
          "
          @click="select(option)"
        >
          <span class="flex min-w-0 items-center gap-2">
            <span
              v-if="option.badge"
              class="inline-flex w-6 shrink-0 justify-center rounded bg-slate-200/70 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {{ option.badge }}
            </span>
            <span class="truncate">{{ option.label }}</span>
          </span>

          <span class="flex shrink-0 items-center gap-2">
            <span
              v-if="option.meta"
              class="tabular-nums text-[11px] text-slate-400 dark:text-slate-500"
            >
              {{ option.meta }}
            </span>
            <svg
              v-if="option.value === modelValue"
              class="size-3.5 shrink-0 text-primary dark:text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
        </button>

        <p
          v-if="filteredOptions.length === 0"
          class="px-3 py-5 text-center text-xs text-slate-600 dark:text-slate-400"
        >
          {{ emptyText ?? $t('common.noResults') }}
        </p>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>

import { optionFocus } from "#shared/utils/studio-navigation";

const { t } = useI18n();
export interface SelectSearchOption {
  value: string;
  label: string;
  meta?: string;
  badge?: string;
  disabled?: boolean;
}

const modelValue = defineModel<string>({ required: true });

const props = withDefaults(
  defineProps<{
    options: SelectSearchOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    ariaLabel?: string;
    searchable?: boolean;
    disabled?: boolean;
    align?: "left" | "right";
    showBadgeInTrigger?: boolean;
    triggerText?: string;
    buttonClass?: string;
    menuClass?: string;
  }>(),
  {
    ariaLabel: "",
    searchable: true,
    disabled: false,
    align: "right",
    showBadgeInTrigger: false,
    triggerText: "",
    buttonClass: "",
    menuClass: "",
  },
);

const emit = defineEmits<{
  change: [value: string];
}>();

const isOpen = ref(false);
const query = ref("");
const listId = useId();
const trigger = ref<HTMLButtonElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const rootRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

const selectedOption = computed(() =>
  props.options.find((option) => option.value === modelValue.value),
);

const triggerLabel = computed(() => {
  if (props.triggerText) return props.triggerText;
  return selectedOption.value?.label || props.placeholder || t("common.choose");
});

const filteredOptions = computed(() => {
  const needle = query.value.trim().toLocaleLowerCase();
  if (!needle) return props.options;
  return props.options.filter(
    (option) =>
      option.label.toLocaleLowerCase().includes(needle) ||
      option.value.toLocaleLowerCase().includes(needle) ||
      (option.badge?.toLocaleLowerCase().includes(needle) ?? false),
  );
});

function close() {
  isOpen.value = false;
  query.value = "";
}

function options() {
  return Array.from(menu.value?.querySelectorAll<HTMLButtonElement>('[role="option"]:enabled') ?? []);
}

function fitMenu() {
  const box = menu.value;
  if (!box) return;
  box.style.translate = "none";
  const rect = box.getBoundingClientRect();
  const left = Math.max(12, Math.min(rect.left, document.documentElement.clientWidth - rect.width - 12));
  box.style.translate = (left - rect.left) + "px";
}

async function open(last = false, arrow = false) {
  if (props.disabled) return;
  isOpen.value = true;
  await nextTick();
  if (!isOpen.value) return;
  fitMenu();
  const items = options();
  const selected = items.find(item => item.getAttribute("aria-selected") === "true");
  if (!arrow && searchInputRef.value) searchInputRef.value.focus();
  else (selected ?? (last ? items.at(-1) : items[0]) ?? searchInputRef.value)?.focus();
}

function toggle() {
  if (isOpen.value) close();
  else void open();
}

function dismiss() {
  close();
  trigger.value?.focus({ preventScroll: true });
}

function select(option: SelectSearchOption) {
  if (props.disabled || option.disabled) return;
  dismiss();
  modelValue.value = option.value;
  emit("change", option.value);
}

function handleKey(event: KeyboardEvent) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  const arrow = key === "ArrowUp" || key === "ArrowDown";
  if (!isOpen.value) {
    if (arrow) {
      event.preventDefault();
      void open(key === "ArrowUp", true);
    }
    return;
  }
  if (key === "Tab") {
    // Move past the whole widget, including in a dialog's Tab loop.
    dismiss();
    return;
  }
  const items = options();
  const searching = event.target === searchInputRef.value;
  if (key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  } else if (searching && key === "Enter") {
    event.preventDefault();
    items[0]?.click();
  } else if (arrow || (!searching && (key === "Home" || key === "End"))) {
    event.preventDefault();
    const index = items.indexOf(event.target as HTMLButtonElement);
    const next = optionFocus(key, index, items.length, props.searchable);
    (next === -1 ? searchInputRef.value : items[next])?.focus();
  }
}

function leave(event: FocusEvent) {
  if (event.relatedTarget && !rootRef.value?.contains(event.relatedTarget as Node)) close();
  else if (!event.relatedTarget) void nextTick(() => {
    if (!rootRef.value?.contains(document.activeElement)) close();
  });
}

function outside(event: MouseEvent) {
  if (!rootRef.value?.contains(event.target as Node)) close();
}

watch(() => props.disabled, disabled => { if (disabled) close(); });
watch(isOpen, (visible, _, cleanup) => {
  if (!visible) return;
  document.addEventListener("click", outside);
  window.addEventListener("resize", fitMenu);
  cleanup(() => {
    document.removeEventListener("click", outside);
    window.removeEventListener("resize", fitMenu);
  });
});
</script>

<style scoped>
button:focus-visible, input:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
</style>
