<template>
  <button
    type="button"
    :title="t('media.delete.buttonTitle')"
    :aria-label="t('media.delete.buttonTitle')"
    :disabled="deleting"
    class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-black/65 text-white backdrop-blur-sm transition hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:cursor-not-allowed disabled:opacity-50"
    @click="isDeleteModalOpen = true"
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
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  </button>

  <AppConfirmModal
    v-model="isDeleteModalOpen"
    :title="t('media.delete.modalTitle')"
    :description="t('media.delete.modalDescription')"
    variant="danger"
    :confirm-label="t('media.delete.confirmLabel')"
    :loading-label="t('media.delete.loadingLabel')"
    size="md"
    :loading="deleting"
    @confirm="confirmDeleteMedia"
  >
    <div
      class="flex items-center gap-3.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"
    >
      <NuxtImg
        v-if="isDeleteModalOpen"
        :src="url"
        :alt="filename"
        class="aspect-4/3 w-20 shrink-0 rounded-lg bg-slate-200 object-cover dark:bg-slate-700"
      />

      <div class="min-w-0 flex-1 space-y-1">
        <p
          class="break-all font-mono text-xs font-medium text-slate-900 dark:text-slate-100"
        >
          {{ filename }}
        </p>

        <p
          v-if="metaLabel"
          class="text-xs tabular-nums text-slate-500 dark:text-slate-400"
        >
          {{ metaLabel }}
        </p>
      </div>
    </div>

    <AppNotification v-if="postCount > 0" variant="error" class="mt-4">
      Media ini masih dipakai di {{ formattedPostCount }} artikel. Menghapusnya
      dapat membuat gambar pada artikel tersebut tidak tampil.
    </AppNotification>
  </AppConfirmModal>
</template>

<script lang="ts" setup>
const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    filename: string;
    url: string;
    postCount?: number;
    size?: number;
  }>(),
  {
    postCount: 0,
  },
);

const emit = defineEmits<{
  deleted: [filename: string];
  error: [message: string];
}>();

const isDeleteModalOpen = ref(false);
const deleting = ref(false);

const numberFormatter = new Intl.NumberFormat("id-ID");

const formattedPostCount = computed(() =>
  numberFormatter.format(props.postCount),
);

const formattedSize = computed(() => {
  const size = props.size;
  if (typeof size !== "number") return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
});

const metaLabel = computed(() => {
  const parts: string[] = [];
  if (formattedSize.value) parts.push(formattedSize.value);
  parts.push(`${formattedPostCount.value} artikel`);
  return parts.join(" · ");
});

async function confirmDeleteMedia() {
  if (!isDeleteModalOpen.value || deleting.value) {
    return;
  }

  deleting.value = true;

  try {
    await $fetch("/api/media/delete", {
      method: "DELETE",
      body: {
        filename: props.filename,
      },
    });

    isDeleteModalOpen.value = false;

    emit("deleted", props.filename);
  } catch (error: unknown) {
    const err = error as {
      data?: {
        statusMessage?: string;
        message?: string;
      };
      message?: string;
    };

    isDeleteModalOpen.value = false;

    emit(
      "error",
      err.data?.statusMessage ||
        err.data?.message ||
        err.message ||
        t("media.delete.failed"),
    );
  } finally {
    deleting.value = false;
  }
}
</script>
