<template>
  <div class="w-full min-w-0">
    <!-- Fallback raw markdown editor when Teksara cannot parse unsupported syntax (prevents blank screen & data loss) -->
    <div v-if="parseError" class="space-y-3">
      <div
        role="alert"
        class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <p class="font-semibold">
          Editor visual (Teksara) belum mendukung sebagian sintaks Markdown di artikel ini.
        </p>
        <p class="mt-1 opacity-90">
          Menampilkan mode Markdown mentah agar isi artikel tetap tampil dan aman dari penimpaan data kosong.
          ({{ parseError }})
        </p>
      </div>

      <textarea
        :value="modelValue"
        :disabled="disabled"
        :placeholder="placeholder ?? t('editor.body')"
        rows="22"
        spellcheck="false"
        class="min-h-[28rem] w-full resize-y rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-relaxed text-slate-800 transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-100"
        @input="handleRawInput"
      />
    </div>

    <template v-else>
      <TeksaraEditor
        v-model="document"
        :preset="preset"
        :config="editorConfig"
        :on-select-image="openStudioMediaPicker"
      />

      <MediaImage
        v-model="isImageOpen"
        @select="handleSelectImage"
      />
    </template>

    <p
      v-if="exportError"
      role="alert"
      class="mt-2 text-xs text-red-600 dark:text-red-400"
    >
      {{ exportError }}
    </p>
  </div>
</template>

<script lang="ts" setup>
import "teksara/highlight";
import { TeksaraEditor } from "teksara/vue";
import {
  createEmptyDocument,
  parseDocument,
  serializeDocument,
  type EditorConfig,
  type ImageSelection,
  type TeksaraDocument,
} from "teksara";
import MediaImage from "../media/image.vue";
import type { Photo } from "#shared/types/unsplash";

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    modelValue: string;
    preset?: "cms" | "markdown";
    disabled?: boolean;
    placeholder?: string;
  }>(),
  {
    preset: "cms",
    disabled: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const { trackDownload } = useUnsplash();

const exportError = ref<string | null>(null);
const parseError = ref<string | null>(null);
const isImageOpen = ref(false);
let lastSerialized = props.modelValue ?? "";

let resolveImageSelection: ((value: ImageSelection | null) => void) | null =
  null;

function settleImageSelection(value: ImageSelection | null) {
  if (!resolveImageSelection) return;
  const resolve = resolveImageSelection;
  resolveImageSelection = null;
  resolve(value);
}

function openStudioMediaPicker(): Promise<ImageSelection | null> {
  if (resolveImageSelection) {
    settleImageSelection(null);
  }
  return new Promise<ImageSelection | null>((resolve) => {
    resolveImageSelection = resolve;
    isImageOpen.value = true;
  });
}

function handleSelectImage(photo: Photo) {
  const hasCredit = Boolean(
    photo.photographer && photo.photographerUrl && photo.sourceUrl,
  );
  const selection: ImageSelection = {
    src: photo.url,
    alt: photo.alt,
    ...(hasCredit
      ? {
          credit: {
            author: photo.photographer,
            authorUrl: photo.photographerUrl,
            sourceUrl: photo.sourceUrl,
          },
        }
      : {}),
  };

  isImageOpen.value = false;
  settleImageSelection(selection);
  void trackDownload(photo);
}

watch(isImageOpen, (open) => {
  if (!open) {
    nextTick(() => settleImageSelection(null));
  }
});

function toDocument(markdown: string): TeksaraDocument {
  if (!markdown || !markdown.trim()) {
    parseError.value = null;
    return createEmptyDocument();
  }
  try {
    const doc = parseDocument(markdown, "markdown-html");
    parseError.value = null;
    return doc;
  } catch (htmlErr) {
    try {
      const doc = parseDocument(markdown, "markdown");
      parseError.value = null;
      return doc;
    } catch (mdErr) {
      const message =
        mdErr instanceof Error
          ? mdErr.message
          : htmlErr instanceof Error
            ? htmlErr.message
            : "Unsupported Markdown syntax.";
      parseError.value = message;
      console.warn("[PostEditorTeksara] Fallback to raw markdown:", message);
      return createEmptyDocument();
    }
  }
}

function toMarkdown(doc: TeksaraDocument): string | null {
  try {
    exportError.value = null;
    return serializeDocument(doc, "markdown-html");
  } catch (error) {
    exportError.value =
      error instanceof Error
        ? t("editor.export") + " " + error.message
        : t("editor.export");
    return null;
  }
}

function handleRawInput(event: Event) {
  const value = (event.target as HTMLTextAreaElement).value;
  lastSerialized = value;
  emit("update:modelValue", value);
}

const document = shallowRef<TeksaraDocument>(toDocument(lastSerialized));

const editorConfig = computed<EditorConfig>(() => ({
  readOnly: props.disabled,
  placeholder: props.placeholder ?? t("editor.body"),
  markdownShortcuts: props.preset === "cms",
  slashCommand: props.preset === "cms",
}));

onBeforeUnmount(() => {
  settleImageSelection(null);
});

watch(document, (nextDoc) => {
  if (parseError.value) return;
  const serialized = toMarkdown(nextDoc);
  if (serialized === null || serialized === lastSerialized) return;
  lastSerialized = serialized;
  emit("update:modelValue", serialized);
});

watch(
  () => props.modelValue,
  (nextValue) => {
    const normalized = nextValue ?? "";
    if (normalized === lastSerialized) return;
    lastSerialized = normalized;
    document.value = toDocument(normalized);
  },
);
</script>
