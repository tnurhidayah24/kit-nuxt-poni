<template>
  <label class="block pt-1">
    <span v-if="label" class="sr-only">{{ label }}</span>

    <textarea
      ref="textarea"
      v-model="model"
      rows="1"
      :placeholder="placeholder"
      :disabled="disabled"
      class="block w-full resize-none overflow-hidden border-0 bg-transparent px-0 py-2 text-4xl font-semibold leading-tight tracking-tight text-slate-900 outline-none placeholder:text-slate-300 focus:ring-0 dark:text-white dark:placeholder:text-slate-600 sm:text-5xl"
      @keydown.enter.prevent
    />
  </label>
</template>

<script lang="ts" setup>
defineProps<{
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}>();

const model = defineModel<string>();
const textarea = ref<HTMLTextAreaElement | null>(null);

function resize() {
  const element = textarea.value;

  if (!element) return;

  element.style.height = "auto";
  element.style.height = `${element.scrollHeight}px`;
}

watch(model, resize, { flush: "post" });

onMounted(() => {
  resize();
  window.addEventListener("resize", resize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", resize);
});
</script>
