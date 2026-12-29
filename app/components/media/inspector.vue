<template>
  <aside
    ref="inspectorRef"
    aria-label="Pratinjau media"
    :style="inspectorMaxHeightStyle"
    class="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111519] lg:sticky lg:top-24"
  >
    <!-- Empty state -->
    <div
      v-if="!media"
      class="flex min-h-72 flex-col items-center justify-center p-6 text-center"
    >
      <div
        class="mb-3 flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800/80 dark:text-slate-500"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-5"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
      </div>
      <p class="text-sm font-medium text-slate-700 dark:text-slate-200">
        Pilih media
      </p>
      <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Klik salah satu gambar di sebelah kiri untuk melihat pratinjau dan detailnya.
      </p>
    </div>

    <!-- Selected media inspector -->
    <template v-else>
      <!-- Header -->
      <div
        class="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800"
      >
        <h2
          class="truncate text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {{ t("media.preview.modalTitle") }}
        </h2>

        <span
          class="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
        >
          {{
            media.source === "unsplash"
              ? t("media.source.unsplash")
              : t("media.source.uploaded")
          }}
        </span>
      </div>

      <!-- Scrollable body -->
      <div class="inspector-scroll min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
        <!-- Image preview -->
        <div
          class="flex aspect-4/3 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/70"
        >
          <div
            v-if="imageError"
            class="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400"
          >
            {{ t("media.preview.loadErrorTitle") }}
          </div>

          <img
            v-else
            :key="media.url"
            :src="media.url"
            :alt="media.alt"
            class="h-full w-full object-contain"
            @load="handleImageLoad"
            @error="handleImageError"
          />
        </div>

        <!-- Primary & secondary actions -->
        <div class="flex flex-col gap-2">
          <button
            type="button"
            class="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-3.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-slate-100 dark:text-slate-900"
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

          <div class="flex items-center gap-2">
            <NuxtLink
              :to="media.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/60"
            >
              Buka asli
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="size-3.5 opacity-70"
                aria-hidden="true"
              >
                <path d="M15 3h6v6" />
                <path d="M10 14 21 3" />
                <path
                  d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
                />
              </svg>
            </NuxtLink>

            <button
              v-if="media.source === 'uploaded' && media.filename"
              type="button"
              :disabled="deleting"
              class="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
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
                class="size-3.5"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
              Hapus
            </button>
          </div>
        </div>

        <!-- Metadata -->
        <div class="border-t border-slate-200 pt-3 dark:border-slate-800">
          <h3
            class="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            {{ t("media.preview.infoTitle") }}
          </h3>

          <dl class="mt-2 divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
            <div
              v-for="item in mediaInformation"
              :key="item.label"
              class="flex items-start justify-between gap-3 py-2"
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
                  class="inline-flex items-center gap-1 underline decoration-slate-300 underline-offset-2 transition hover:text-primary hover:decoration-current dark:decoration-slate-600 dark:hover:text-white"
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
                    class="size-3 shrink-0 opacity-70"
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

        <!-- Article usage list -->
        <div class="border-t border-slate-200 pt-3 dark:border-slate-800">
          <div class="flex items-center justify-between gap-2">
            <h3
              class="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              {{ t("media.usage.articleListTitle") }}
              <span class="ml-1 tabular-nums">
                ({{ numberFormatter.format(media.postCount) }})
              </span>
            </h3>
          </div>

          <input
            v-if="(media.articles?.length ?? 0) > 4"
            v-model="articleSearch"
            type="search"
            placeholder="Cari artikel..."
            aria-label="Cari artikel dalam daftar penggunaan media"
            class="mt-2.5 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500"
          />

          <div
            v-if="filteredArticles.length > 0"
            class="mt-2 divide-y divide-slate-100 dark:divide-slate-800/80"
          >
            <NuxtLink
              v-for="article in filteredArticles"
              :key="article.id"
              :to="`/posts/${article.id}`"
              class="group flex items-center justify-between gap-2 rounded-lg px-1.5 py-2 transition-colors hover:bg-slate-50 dark:hover:bg-white/4"
            >
              <span
                class="min-w-0 truncate text-xs font-medium text-slate-700 transition-colors group-hover:text-slate-950 dark:text-slate-300 dark:group-hover:text-white"
              >
                {{ getArticleTitle(article) }}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="size-3.5 shrink-0 text-slate-400 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-slate-500"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </NuxtLink>
          </div>

          <p
            v-else-if="articleSearch.trim()"
            class="mt-2 text-xs text-slate-500 dark:text-slate-400"
          >
            Artikel tidak ditemukan.
          </p>

          <p
            v-else
            class="mt-2 text-xs text-slate-500 dark:text-slate-400"
          >
            {{ t("media.usage.emptyTitle") }}
          </p>
        </div>
      </div>
    </template>

    <!-- Delete confirmation modal (uploaded media only) -->
    <AppConfirmModal
      v-if="media && media.source === 'uploaded' && media.filename"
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
          :src="media.url"
          :alt="media.filename"
          class="aspect-4/3 w-20 shrink-0 rounded-lg bg-slate-200 object-cover dark:bg-slate-700"
        />

        <div class="min-w-0 flex-1 space-y-1">
          <p
            class="break-all font-mono text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            {{ media.filename }}
          </p>

          <p class="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {{ deleteMetaLabel }}
          </p>
        </div>
      </div>

      <AppNotification v-if="media.postCount > 0" variant="error" class="mt-4">
        Media ini masih dipakai di {{ numberFormatter.format(media.postCount) }}
        artikel. Menghapusnya dapat membuat gambar pada artikel tersebut tidak
        tampil.
      </AppNotification>
    </AppConfirmModal>
  </aside>
</template>

<script lang="ts" setup>
import type { MediaArticle, MediaData } from "#shared/types/media";

const { t, locale } = useI18n();

const props = defineProps<{
  media: MediaData | null;
}>();

const emit = defineEmits<{
  copied: [];
  deleted: [filename: string];
  error: [message: string];
}>();

const inspectorRef = ref<HTMLElement | null>(null);
const inspectorMaxHeight = ref<number | null>(null);

const imageError = ref(false);
const imageWidth = ref<number | null>(null);
const imageHeight = ref<number | null>(null);
const copyState = ref<"idle" | "copied" | "error">("idle");
const articleSearch = ref("");
const isDeleteModalOpen = ref(false);
const deleting = ref(false);

let copyTimer: ReturnType<typeof setTimeout> | null = null;
let rafId: number | null = null;

const numberFormatter = new Intl.NumberFormat("id-ID");

const inspectorMaxHeightStyle = computed(() => {
  if (inspectorMaxHeight.value === null) return undefined;

  return {
    maxHeight: `${inspectorMaxHeight.value}px`,
  };
});

function updateInspectorHeight() {
  if (!import.meta.client) return;

  if (window.innerWidth < 1024 || !inspectorRef.value) {
    inspectorMaxHeight.value = null;
    return;
  }

  const bottomGap = 24;
  const minStickyTop = 96; // matches lg:top-24
  const rect = inspectorRef.value.getBoundingClientRect();
  const effectiveTop = Math.max(rect.top, minStickyTop);
  const available = Math.floor(window.innerHeight - effectiveTop - bottomGap);

  inspectorMaxHeight.value = Math.max(280, available);
}

function scheduleHeightUpdate() {
  if (!import.meta.client || rafId !== null) return;

  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    updateInspectorHeight();
  });
}

onMounted(() => {
  updateInspectorHeight();
  window.addEventListener("scroll", scheduleHeightUpdate, { passive: true });
  window.addEventListener("resize", scheduleHeightUpdate, { passive: true });
});

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer);
  if (rafId !== null) window.cancelAnimationFrame(rafId);
  window.removeEventListener("scroll", scheduleHeightUpdate);
  window.removeEventListener("resize", scheduleHeightUpdate);
});

// Reset local inspector state when selected media changes
watch(
  () => props.media?.id,
  () => {
    imageWidth.value = null;
    imageHeight.value = null;
    imageError.value = false;
    copyState.value = "idle";
    articleSearch.value = "";
    isDeleteModalOpen.value = false;
    nextTick(scheduleHeightUpdate);
  },
);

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
  if (!props.media) return;

  if (!navigator.clipboard?.writeText) {
    copyState.value = "error";
    emit("error", "Clipboard tidak tersedia di browser ini.");
    return;
  }

  try {
    const resolvedUrl = new URL(props.media.url, window.location.origin).href;
    await navigator.clipboard.writeText(resolvedUrl);
    copyState.value = "copied";
    emit("copied");
  } catch {
    copyState.value = "error";
    emit("error", "Gagal menyalin URL media.");
  }

  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyState.value = "idle";
  }, 2000);
}

async function confirmDeleteMedia() {
  if (
    !props.media ||
    props.media.source !== "uploaded" ||
    !props.media.filename ||
    !isDeleteModalOpen.value ||
    deleting.value
  ) {
    return;
  }

  const filename = props.media.filename;
  deleting.value = true;

  try {
    await $fetch("/api/media/delete", {
      method: "DELETE",
      body: { filename },
    });

    isDeleteModalOpen.value = false;
    emit("deleted", filename);
  } catch (error: unknown) {
    const err = error as {
      data?: { statusMessage?: string; message?: string };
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

const resolution = computed(() => {
  if (!imageWidth.value || !imageHeight.value) {
    return "—";
  }

  return `${numberFormatter.format(imageWidth.value)} × ${numberFormatter.format(imageHeight.value)} px`;
});

const fileFormat = computed(() => {
  const filename = props.media?.filename;

  if (!filename) return "—";

  return filename.split(".").pop()?.toUpperCase() ?? "—";
});

const fileSize = computed(() => {
  const size = props.media?.size;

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

const deleteMetaLabel = computed(() => {
  if (!props.media) return "";
  const parts: string[] = [];
  if (fileSize.value !== "—") parts.push(fileSize.value);
  parts.push(`${numberFormatter.format(props.media.postCount)} artikel`);
  return parts.join(" · ");
});

const mediaInformation = computed<
  Array<{ label: string; value: string; href?: string }>
>(() => {
  if (!props.media) return [];

  const usageValue = `${numberFormatter.format(props.media.postCount)} artikel`;

  if (props.media.source === "uploaded") {
    return [
      {
        label: t("media.preview.labels.filename"),
        value: props.media.filename || props.media.alt,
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

function getArticleTitle(article: MediaArticle) {
  const currentLocale = locale.value === "en" ? "en" : "id";

  return (
    article.titles?.[currentLocale] ||
    article.title ||
    t("media.usage.untitledArticle")
  );
}

const filteredArticles = computed(() => {
  const list = props.media?.articles ?? [];
  const query = articleSearch.value.trim().toLowerCase();

  if (!query) return list;

  return list.filter((article) =>
    getArticleTitle(article).toLowerCase().includes(query),
  );
});
</script>

<style scoped>
.inspector-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.inspector-scroll::-webkit-scrollbar {
  display: none;
}
</style>
