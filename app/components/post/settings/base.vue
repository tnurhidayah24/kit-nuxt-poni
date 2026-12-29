<template>
  <!-- Sidebar Anchor -->
  <div
    ref="anchorRef"
    class="pointer-events-none absolute inset-x-0 top-0 h-0"
    aria-hidden="true"
  />

  <Teleport to="body">
    <aside
      ref="sidebarRef"
      :style="sidebarStyle"
      class="fixed inset-0 z-50 flex h-dvh min-h-0 w-full shrink-0 flex-col overflow-hidden border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111519] lg:inset-auto lg:right-5 lg:top-28 lg:z-20 lg:h-[calc(100dvh-9rem)] lg:w-80 lg:rounded-2xl lg:border"
      :aria-label="$t('editor.settings')"
    >
      <!-- Header -->
      <div
        class="shrink-0 space-y-4 border-b border-slate-200 p-4 dark:border-slate-800"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-semibold text-primary dark:text-white">
              {{ $t('editor.panel') }}
            </h2>

            <span
              class="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            >
              {{ translation.language }}
            </span>
          </div>

          <button
            type="button"
            :aria-label="$t('editor.close')"
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            @click="emit('close')"
          >
            <SvgIconX class="h-5 w-5" />
          </button>
        </div>

        <AppSegmentControl v-model="activeTab" :options="tabs" />
      </div>

      <!-- Scrollable Content -->
      <div
        class="settings-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pb-5"
      >
        <PostSettingsGeneral
          v-show="activeTab === 'post'"
          :key="translation.language"
          :model-value="translation"
          :draft-creation="draftCreation"
          :can-publish="canPublish"
          :publish-disabled-reason="publishDisabledReason"
          :manual-seo-description="isCurrentSeoDescriptionManual"
          :published-at-locked="publishedAtLocked"
        />

        <PostSettingsSeo
          v-show="activeTab === 'seo'"
          :key="translation.language"
          v-model="translation.seo"
          :draft-creation="draftCreation"
          :slug-locked="slugLocked ?? publishedAtLocked"
          @manual-seo-description-change="setManualSeoDescription"
        />
      </div>
    </aside>
  </Teleport>
</template>

<script lang="ts" setup>
import type { PostLanguage, PostTranslation } from "#shared/types/post-detail";
import {
  SEO_DESCRIPTION_LIMIT,
  truncateAtWordBoundary,
} from "#shared/utils/post-save-metadata";

const { t } = useI18n();

type SettingsTab = "post" | "seo";

const props = defineProps<{
  translation: PostTranslation;
  draftCreation?: boolean;
  canPublish?: boolean;
  publishDisabledReason?: string;
  publishedAtLocked?: boolean;
  slugLocked?: boolean;
}>();
const emit = defineEmits<{
  close: [];
}>();

// Settings Tabs
const activeTab = ref<SettingsTab>("post");

const tabs = computed(() => [
  { label: t("editor.article"), value: "post" },
  { label: "SEO", value: "seo" },
]);

// Auto-sync Description -> SEO Description
const manualSeoDescriptionByLang = reactive<
  Partial<Record<PostLanguage, boolean>>
>({});

const isCurrentSeoDescriptionManual = computed(() => {
  const lang = props.translation.language;
  const stored = manualSeoDescriptionByLang[lang];
  if (stored !== undefined) return stored;

  const currentSeoDesc = props.translation.seo.description.trim();
  return (
    currentSeoDesc.length > 0 &&
    currentSeoDesc !==
      truncateAtWordBoundary(
        props.translation.description,
        SEO_DESCRIPTION_LIMIT,
      )
  );
});

function setManualSeoDescription(isManual: boolean) {
  manualSeoDescriptionByLang[props.translation.language] = isManual;
}

// Sidebar Position
const anchorRef = ref<HTMLElement | null>(null);
const sidebarRef = ref<HTMLElement | null>(null);

const sidebarTop = ref<number | null>(null);
const sidebarHeight = ref<number | null>(null);

const sidebarStyle = computed(() => {
  if (sidebarTop.value === null || sidebarHeight.value === null) {
    return undefined;
  }

  return {
    top: `${sidebarTop.value}px`,
    height: `${sidebarHeight.value}px`,
  };
});

// Responsive Layout
let desktopMedia: MediaQueryList | null = null;
let animationFrame: number | null = null;
let resizeObserver: ResizeObserver | null = null;

function updateSidebarPosition() {
  const anchor = anchorRef.value;

  if (!anchor || !sidebarRef.value) return;

  // Preserve fullscreen mobile layout.
  if (!desktopMedia?.matches) {
    sidebarTop.value = null;
    sidebarHeight.value = null;

    return;
  }

  const rootFontSize = parseFloat(
    window.getComputedStyle(document.documentElement).fontSize,
  );

  // Berhenti tepat di bawah sticky header (+ jarak 1.25rem).
  const siteHeader = document.querySelector("header");
  const headerBottom = siteHeader
    ? Math.max(0, siteHeader.getBoundingClientRect().bottom)
    : 0;
  const minimumTop = headerBottom + rootFontSize * 1.25;

  // Tailwind pb-8.
  const bottomSpacing = rootFontSize * 2;

  // Measure the original editor position.
  const anchorTop = anchor.getBoundingClientRect().top;

  // Simulate sticky positioning.
  const top = Math.max(minimumTop, anchorTop);

  const height = Math.max(
    0,
    Math.floor(window.innerHeight - top - bottomSpacing),
  );

  sidebarTop.value = top;
  sidebarHeight.value = height;
}

function scheduleSidebarUpdate() {
  if (animationFrame !== null) return;

  animationFrame = window.requestAnimationFrame(() => {
    animationFrame = null;

    updateSidebarPosition();
  });
}

// Lifecycle
onMounted(() => {
  desktopMedia = window.matchMedia("(min-width: 1024px)");

  updateSidebarPosition();

  window.addEventListener("scroll", scheduleSidebarUpdate, {
    passive: true,
    capture: true,
  });

  window.addEventListener("resize", scheduleSidebarUpdate);

  desktopMedia.addEventListener("change", scheduleSidebarUpdate);

  if (anchorRef.value?.parentElement) {
    resizeObserver = new ResizeObserver(scheduleSidebarUpdate);

    resizeObserver.observe(anchorRef.value.parentElement);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", scheduleSidebarUpdate, true);

  window.removeEventListener("resize", scheduleSidebarUpdate);

  desktopMedia?.removeEventListener("change", scheduleSidebarUpdate);

  resizeObserver?.disconnect();

  if (animationFrame !== null) {
    window.cancelAnimationFrame(animationFrame);
  }
});
</script>

<style scoped>
.settings-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.settings-scroll::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}
</style>
