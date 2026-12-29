<template>
  <button
    type="button"
    :title="t('media.preview.buttonTitle')"
    :aria-label="t('media.preview.buttonTitle')"
    class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-black/65 text-white backdrop-blur-sm transition hover:bg-black/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
    @click="openPreview"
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
      <path
        d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  </button>

  <AppModal
    v-model="isPreviewOpen"
    :title="t('media.preview.modalTitle')"
    size="xl"
  >
    <div
      class="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(17rem,1fr)] lg:items-start"
    >
      <!-- Image preview column -->
      <div
        class="flex min-h-64 items-center justify-center overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900/70"
      >
        <DataEmpty
          v-if="imageError"
          :title="t('media.preview.loadErrorTitle')"
          :description="t('media.preview.loadErrorDescription')"
        />

        <img
          v-else-if="isPreviewOpen"
          :src="media.url"
          :alt="media.alt"
          class="max-h-[68vh] w-full object-contain"
          @load="handleImageLoad"
          @error="handleImageError"
        />
      </div>

      <!-- Inspector column -->
      <div class="flex min-w-0 flex-col gap-5">
        <div>
          <h3
            class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            {{ t("media.preview.infoTitle") }}
          </h3>

          <dl
            class="mt-2 divide-y divide-slate-200 text-sm dark:divide-slate-800"
          >
            <div
              v-for="item in mediaInformation"
              :key="item.label"
              class="flex items-start justify-between gap-4 py-3"
            >
              <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                {{ item.label }}
              </dt>

              <dd
                class="min-w-0 wrap-break-word text-right font-medium text-slate-900 dark:text-slate-100"
              >
                <NuxtLink
                  v-if="item.href"
                  :to="item.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 underline decoration-slate-300 underline-offset-4 transition hover:text-primary hover:decoration-current dark:decoration-slate-600 dark:hover:text-white"
                >
                  {{ item.value }}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="size-3.5 shrink-0 opacity-70"
                    aria-hidden="true"
                  >
                    <path d="M15 3h6v6" />
                    <path d="M10 14 21 3" />
                    <path
                      d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
                    />
                  </svg>
                </NuxtLink>
                <span v-else>{{ item.value }}</span>
              </dd>
            </div>
          </dl>
        </div>

        <!-- Quick actions -->
        <div class="flex flex-col gap-2 pt-1">
          <button
            type="button"
            class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-slate-100 dark:text-slate-900"
            @click="copyImageUrl"
          >
            <svg
              v-if="copyState === 'copied'"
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
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <svg
              v-else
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
              <path
                d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
              />
            </svg>
            {{
              copyState === "copied"
                ? "URL tersalin"
                : copyState === "error"
                  ? "Gagal menyalin URL"
                  : "Salin URL"
            }}
          </button>

          <NuxtLink
            :to="media.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/60"
          >
            Buka gambar asli
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="size-4 opacity-70"
              aria-hidden="true"
            >
              <path d="M15 3h6v6" />
              <path d="M10 14 21 3" />
              <path
                d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
              />
            </svg>
          </NuxtLink>
        </div>
      </div>
    </div>
  </AppModal>
</template>

<script lang="ts" setup>
import type { MediaData } from "#shared/types/media";

const { t } = useI18n();

const props = defineProps<{
  media: MediaData;
}>();

const isPreviewOpen = ref(false);
const imageError = ref(false);
const copyState = ref<"idle" | "copied" | "error">("idle");

const imageWidth = ref<number | null>(null);
const imageHeight = ref<number | null>(null);

let copyTimer: ReturnType<typeof setTimeout> | null = null;

const numberFormatter = new Intl.NumberFormat("id-ID");

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer);
});

function openPreview() {
  imageWidth.value = null;
  imageHeight.value = null;
  imageError.value = false;
  copyState.value = "idle";

  isPreviewOpen.value = true;
}

function handleImageLoad(event: Event) {
  const image = event.target as HTMLImageElement;

  imageWidth.value = image.naturalWidth;
  imageHeight.value = image.naturalHeight;
  imageError.value = false;
}

function handleImageError() {
  imageWidth.value = null;
  imageHeight.value = null;
  imageError.value = true;
}

async function copyImageUrl() {
  if (!navigator.clipboard?.writeText) {
    copyState.value = "error";
    return;
  }

  try {
    const resolvedUrl = new URL(props.media.url, window.location.origin).href;
    await navigator.clipboard.writeText(resolvedUrl);
    copyState.value = "copied";
  } catch {
    copyState.value = "error";
  }

  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyState.value = "idle";
  }, 2000);
}

const resolution = computed(() => {
  if (!imageWidth.value || !imageHeight.value) {
    return "—";
  }

  return `${numberFormatter.format(imageWidth.value)} × ${numberFormatter.format(imageHeight.value)} px`;
});

const fileFormat = computed(() => {
  const filename = props.media.filename;

  if (!filename) return "—";

  return filename.split(".").pop()?.toUpperCase() ?? "—";
});

const fileSize = computed(() => {
  const size = props.media.size;

  if (typeof size !== "number") {
    return "—";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
});

const mediaInformation = computed<
  Array<{ label: string; value: string; href?: string }>
>(() => {
  const usageValue = `${numberFormatter.format(props.media.postCount)} artikel`;

  if (props.media.source === "uploaded") {
    return [
      {
        label: t("media.preview.labels.filename"),
        value: props.media.filename || props.media.alt,
      },
      {
        label: t("media.preview.labels.source"),
        value: t("media.source.uploaded"),
      },
      {
        label: t("media.preview.labels.format"),
        value: fileFormat.value,
      },
      {
        label: t("media.preview.labels.fileSize"),
        value: fileSize.value,
      },
      {
        label: t("media.preview.labels.resolution"),
        value: resolution.value,
      },
      {
        label: t("media.preview.labels.usage"),
        value: usageValue,
      },
    ];
  }

  return [
    {
      label: t("media.preview.labels.description"),
      value: props.media.alt || "—",
    },
    {
      label: t("media.preview.labels.source"),
      value: t("media.source.unsplash"),
      href: props.media.sourceUrl,
    },
    {
      label: t("media.preview.labels.resolution"),
      value: resolution.value,
    },
    {
      label: t("media.preview.labels.usage"),
      value: usageValue,
    },
  ];
});
</script>
