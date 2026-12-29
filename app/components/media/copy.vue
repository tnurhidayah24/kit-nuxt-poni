<template>
  <button
    type="button"
    :title="t('media.copy.title')"
    :aria-label="t('media.copy.title')"
    class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-black/65 text-white backdrop-blur-sm transition hover:bg-black/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
    @click="copyUrl"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="size-4"
      aria-hidden="true"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  </button>
</template>

<script lang="ts" setup>
const { t } = useI18n();

const props = defineProps<{
  url: string;
}>();

const emit = defineEmits<{
  copied: [];
  error: [message: string];
}>();

async function copyUrl() {
  if (!navigator.clipboard?.writeText) {
    emit("error", t("media.copy.clipboardUnavailable"));

    return;
  }

  try {
    const url = new URL(props.url, window.location.origin).href;

    await navigator.clipboard.writeText(url);

    emit("copied");
  } catch {
    emit("error", t("media.copy.failed"));
  }
}
</script>
