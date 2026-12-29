<template>
  <div
    class="relative flex h-14 items-center rounded-xl border border-slate-200 bg-white text-sm text-slate-900 outline-none transition duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 dark:border-slate-700 dark:bg-[#151a20] dark:text-slate-100 dark:focus-within:border-slate-500 dark:focus-within:ring-slate-500/15"
  >
    <input
      v-model="model"
      type="text"
      :placeholder="placeholder ?? $t('common.searchHint')"
      :aria-label="label ?? $t('common.search')"
      :disabled="disabled"
      class="h-full w-full rounded-xl bg-transparent pl-5 pr-12 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition duration-200 dark:text-slate-100 dark:placeholder:text-slate-500"
      @keydown.esc="clearSearch"
    />

    <SvgIconSearch
      class="pointer-events-none absolute right-4 h-5 w-5 fill-slate-400"
    />
  </div>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    placeholder?: string;
    label?: string;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const model = defineModel<string>({
  required: true,
});

function clearSearch() {
  if (props.disabled) return;

  model.value = "";
}
</script>

<style></style>
