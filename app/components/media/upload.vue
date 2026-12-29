<template>
  <div>
    <button
      type="button"
      :disabled="disabled || uploading"
      class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-700"
      @click="openFilePicker"
    >
      <SvgIconPlus class="w-5" />

      {{ uploading ? t("media.upload.uploading") : t("media.upload.button") }}
    </button>

    <input
      ref="fileInput"
      type="file"
      :accept="MEDIA_ACCEPT"
      multiple
      class="hidden"
      @change="handleUpload"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  MAX_FILE_SIZE,
  MAX_FILES,
  ALLOWED_IMAGE_TYPES,
  MEDIA_ACCEPT,
} from "#shared/constants/media";

const { t } = useI18n();

const props = defineProps<{
  disabled?: boolean;
}>();

const emit = defineEmits<{
  uploaded: [total: number];
  error: [message: string];
  warning: [message: string];
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);

function openFilePicker() {
  if (props.disabled || uploading.value) return;

  fileInput.value?.click();
}

async function handleUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);

  input.value = "";

  if (!files.length || uploading.value || props.disabled) {
    return;
  }

  if (files.length > MAX_FILES) {
    emit("warning", t("media.upload.maxFiles", { max: MAX_FILES }));

    return;
  }

  for (const file of files) {
    if (!Object.hasOwn(ALLOWED_IMAGE_TYPES, file.type)) {
      emit("warning", t("media.upload.unsupportedFormat", { name: file.name }));

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      emit(
        "warning",
        t("media.upload.maxFileSize", {
          name: file.name,
          size: MAX_FILE_SIZE / (1024 * 1024),
        }),
      );

      return;
    }
  }

  const formData = new FormData();

  for (const file of files) {
    formData.append("files", file);
  }

  uploading.value = true;

  try {
    const response = await $fetch<{
      success: boolean;
      total: number;
    }>("/api/media/upload", {
      method: "POST",
      body: formData,
    });

    emit("uploaded", response.total);
  } catch (error: unknown) {
    const err = error as {
      data?: {
        statusMessage?: string;
        message?: string;
      };
      message?: string;
    };

    emit(
      "error",
      err.data?.statusMessage ||
        err.data?.message ||
        err.message ||
        t("media.upload.failed"),
    );
  } finally {
    uploading.value = false;
  }
}
</script>
