<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex h-dvh flex-col bg-white dark:bg-[#111519]"
        ref="previewPanel"
        tabindex="-1"
        role="dialog"
        @keydown.tab="trapTab"
        @keydown.esc.stop="close"
        aria-modal="true"
        :aria-label="$t('preview.title')"
      >
        <!-- Slim top bar -->
        <header
          class="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-2 py-2 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-[#111519]/95 sm:px-6"
        >
          <div class="flex min-w-0 items-center gap-3">
            <button
              type="button"
              class="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              @click="close"
            >
              <svg
                class="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              <span>{{ $t('common.back') }}</span>
            </button>

            <span
              class="hidden h-5 w-px bg-slate-200 dark:bg-slate-800 sm:block"
              aria-hidden="true"
            />

            <div class="hidden min-w-0 items-center gap-2 sm:flex">
              <span
                class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {{ $t('common.preview') }}
              </span>
              <span
                v-if="layout && viewportMode !== 'seo'"
                class="truncate text-xs text-slate-400 dark:text-slate-500"
              >
                {{ $t('editor.' + layout.position) }}
              </span>
              <span
                v-else-if="viewportMode === 'seo'"
                class="truncate text-xs text-slate-400 dark:text-slate-500"
              >
                {{ $t('preview.results') }}
              </span>
            </div>
          </div>

          <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
            <AppSegmentControl
              v-model="viewportMode"
              :options="viewportOptions"
            />

            <AppSelectSearch
              v-if="languages.length > 1"
              :model-value="language"
              :options="languageSelectOptions"
              align="right"
              :placeholder="$t('common.chooseLanguage')"
              :search-placeholder="$t('common.searchLanguage')"
              button-class="max-w-36"
              :aria-label="$t('preview.language')"
              :show-badge-in-trigger="true"
              @update:model-value="switchLanguage"
            />

            <button
              type="button"
              :aria-label="$t('preview.close')"
              class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              @click="close"
            >
              <SvgIconX class="size-5" />
            </button>
          </div>
        </header>

        <!-- Full-page scrollable canvas -->
        <main class="min-h-0 flex-1 overflow-y-auto px-5 py-8 sm:px-8 sm:py-12">
          <!-- Dedicated SEO preview mode -->
          <div
            v-if="article && viewportMode === 'seo'"
            class="mx-auto max-w-2xl space-y-6"
          >
            <div>
              <h2
                class="text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                {{ $t('preview.seo') }}
              </h2>
              <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {{ $t('preview.description') }}
              </p>
            </div>

            <!-- Google SERP Card -->
            <section
              :aria-label="$t('preview.google')"
              class="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1117]"
            >
              <div class="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  class="flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {{ brand.initials[0] || "P" }}
                </span>
                <div class="min-w-0">
                  <p
                    class="truncate text-xs font-medium text-slate-900 dark:text-slate-100"
                  >
                    {{ brand.domain }}
                  </p>
                  <p
                    class="truncate text-xs text-slate-500 dark:text-slate-400"
                  >
                    {{ seoBreadcrumb }}
                  </p>
                </div>
              </div>

              <p
                class="mt-3 wrap-break-word text-xl font-medium leading-snug text-blue-700 dark:text-blue-400"
              >
                {{ seoTitle }}
              </p>

              <p
                class="mt-1.5 wrap-break-word text-sm leading-relaxed"
                :class="
                  article.seo.description
                    ? 'text-slate-600 dark:text-slate-300'
                    : 'italic text-slate-400 dark:text-slate-500'
                "
              >
                {{
                  article.seo.description ||
                  $t('preview.noDescription')
                }}
              </p>
            </section>

            <!-- Meta summary & length checks -->
            <section
              :aria-label="$t('preview.summary')"
              class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1117]"
            >
              <h3
                class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {{ $t('preview.metadata') }}
              </h3>

              <dl
                class="mt-3 divide-y divide-slate-100 text-sm dark:divide-slate-800/80"
              >
                <div class="flex items-start justify-between gap-4 py-3">
                  <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                    {{ $t('editor.seoTitle') }}
                  </dt>
                  <dd class="min-w-0 text-right">
                    <span
                      class="font-medium tabular-nums"
                      :class="
                        seoTitle.length > 60
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-900 dark:text-slate-100'
                      "
                    >
                      {{ seoTitle.length }} / 60 {{ $t('editor.characters') }}
                    </span>
                    <p
                      v-if="seoTitle.length > 60"
                      class="mt-0.5 text-xs text-amber-600 dark:text-amber-400"
                    >
                      {{ $t('preview.longTitle') }}
                    </p>
                  </dd>
                </div>

                <div class="flex items-start justify-between gap-4 py-3">
                  <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                    {{ $t('editor.seoDescription') }}
                  </dt>
                  <dd class="min-w-0 text-right">
                    <span
                      class="font-medium tabular-nums"
                      :class="
                        seoDescriptionLength === 0 || seoDescriptionLength > 160
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-900 dark:text-slate-100'
                      "
                    >
                      {{ seoDescriptionLength }} / 160 {{ $t('editor.characters') }}
                    </span>
                    <p
                      v-if="seoDescriptionLength === 0"
                      class="mt-0.5 text-xs text-amber-600 dark:text-amber-400"
                    >
                      {{ $t('preview.missing') }}
                    </p>
                    <p
                      v-else-if="seoDescriptionLength > 160"
                      class="mt-0.5 text-xs text-amber-600 dark:text-amber-400"
                    >
                      {{ $t('preview.longDescription') }}
                    </p>
                  </dd>
                </div>

                <div class="flex items-start justify-between gap-4 py-3">
                  <dt class="shrink-0 text-slate-500 dark:text-slate-400">
                    {{ $t('preview.slug') }}
                  </dt>
                  <dd
                    class="min-w-0 break-all text-right font-mono text-xs text-slate-700 dark:text-slate-300"
                  >
                    {{ seoPath }}
                  </dd>
                </div>
              </dl>

              <p class="mt-3 text-xs text-slate-400 dark:text-slate-500">
                {{ $t('preview.unsaved') }}
              </p>
            </section>
          </div>

          <!-- Article reading preview (Desktop / Mobile) -->
          <div
            v-else-if="article && layout"
            class="mx-auto transition-all duration-200"
            :class="
              viewportMode === 'mobile'
                ? 'max-w-100 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111519]'
                : layout.position !== 'default'
                  ? 'max-w-5xl'
                  : 'max-w-3xl'
            "
          >
            <div
              class="grid gap-8 lg:gap-12"
              :class="
                viewportMode === 'mobile'
                  ? ''
                  : layout.position === 'left'
                    ? 'lg:grid-cols-[13rem_minmax(0,1fr)]'
                    : layout.position === 'right'
                      ? 'lg:grid-cols-[minmax(0,1fr)_13rem]'
                      : ''
              "
            >
              <article
                class="min-w-0"
                :class="{
                  'lg:order-2':
                    viewportMode !== 'mobile' && layout.position === 'left',
                }"
              >
                <h1
                  class="mb-6 wrap-break-word text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
                  :class="viewportMode === 'mobile' ? 'text-2xl!' : ''"
                >
                  {{ article.title || $t('common.untitled') }}
                </h1>
                <p v-if="article.description" class="mb-5 text-slate-500 dark:text-slate-400">{{ article.description }}</p>
                <img v-if="article.thumbnail?.url?.startsWith('https://')" :src="article.thumbnail.url"
                  :alt="article.thumbnail.alt" referrerpolicy="no-referrer" class="mb-6 max-h-96 w-full rounded-lg object-cover" />

                <!-- Only the preview-specific sanitized renderer feeds v-html. -->
                <div
                  v-if="previewHtml"
                  class="preview-article text-slate-700 dark:text-slate-300 [--pv-heading:#0f172a] dark:[--pv-heading:#f8fafc] [--pv-border:#e2e8f0] dark:[--pv-border:#1e293b] [--pv-pre-bg:#f8fafc] dark:[--pv-pre-bg:#0d1117] [--pv-pre-text:#1e293b] dark:[--pv-pre-text:#e2e8f0] [--pv-quote-border:#cbd5e1] dark:[--pv-quote-border:#334155] [--pv-quote-text:#475569] dark:[--pv-quote-text:#94a3b8] [--pv-inline-code-bg:#f1f5f9] dark:[--pv-inline-code-bg:rgba(255,255,255,0.08)]"
                  v-html="previewHtml"
                />
                <p v-else class="text-sm text-slate-500 dark:text-slate-400">
                  {{ $t('preview.empty') }}
                </p>
              </article>

              <aside
                v-if="layout.position !== 'default'"
                class="text-sm"
                :class="[
                  viewportMode === 'mobile'
                    ? 'border-t border-slate-200 pt-6 dark:border-slate-800'
                    : layout.position === 'left'
                      ? 'lg:order-1 lg:border-r lg:border-slate-200 lg:pr-6 dark:lg:border-slate-800'
                      : 'lg:order-2 lg:border-l lg:border-slate-200 lg:pl-6 dark:lg:border-slate-800',
                ]"
              >
                <p
                  class="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
                >
                  {{ $t('categories.title') }}
                </p>
                <ul
                  v-if="article.categories.length"
                  class="mt-3 space-y-2 text-slate-600 dark:text-slate-400"
                >
                  <li v-for="category in article.categories" :key="category">
                    {{ category }}
                  </li>
                </ul>
                <p
                  v-else
                  class="mt-2 text-xs text-slate-400 dark:text-slate-500"
                >
                  {{ $t('preview.noCategories') }}
                </p>
              </aside>
            </div>
          </div>

          <p
            v-else
            class="py-16 text-center text-sm text-slate-500 dark:text-slate-400"
          >
            {{ $t('preview.unavailable') }}
          </p>
        </main>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts" setup>
import type { PostLanguage, PostTranslation } from "#shared/types/post-detail";
import { getPostLayout } from "#shared/utils/post-layout";

const { t, locales } = useI18n();

type PreviewArticle = Pick<
  PostTranslation,
  "title" | "description" | "thumbnail" | "categories" | "layout" | "seo"
> & {
  markdown: string;
};

const props = defineProps<{
  article: PreviewArticle | null;
  languages: { label: string; value: PostLanguage }[];
}>();
const isOpen = defineModel<boolean>({ required: true });
const language = defineModel<PostLanguage>("language", { required: true });

const viewportMode = ref<"desktop" | "mobile" | "seo">("desktop");
const viewportOptions = computed(() => [
  { label: t("preview.desktop"), value: "desktop" },
  { label: t("preview.mobile"), value: "mobile" },
  { label: "SEO", value: "seo" },
]);

const languageSelectOptions = computed(() =>
  props.languages.map((option) => ({
    value: option.value,
    label: locales.value.find((item) => item.code === option.value)?.name || option.label,
    badge: option.value,
  })),
);

const seoTitle = computed(
  () => props.article?.seo.title || props.article?.title || t("common.untitled"),
);

const seoDescriptionLength = computed(
  () => props.article?.seo.description?.trim().length ?? 0,
);

const seoPath = computed(() => {
  const prefix = language.value === "id" ? "/id/article/" : "/article/";
  return `${prefix}${props.article?.seo.slug || ""}`;
});

const { brand } = useAppConfig();
const seoBreadcrumb = computed(() => {
  const langPart = language.value === "id" ? "id › article" : "article";
  const slugPart = props.article?.seo.slug || "slug-artikel";
  return `https://${brand.domain} › ${langPart} › ${slugPart}`;
});

const { markdownToPreviewHtml } = useMarkdownConverter();
const layout = computed(() =>
  props.article ? getPostLayout(props.article.layout) : null,
);
const previewHtml = computed(() =>
  isOpen.value && props.article
    ? markdownToPreviewHtml(props.article.markdown)
    : "",
);

function close() {
  isOpen.value = false;
}

function switchLanguage(value: string) {
  const option = props.languages.find((item) => item.value === value);
  if (option) language.value = option.value;
}

const previewPanel = ref<HTMLElement | null>(null);
const trapTab = useDialogFocus(previewPanel);
</script>

<style scoped>
.preview-article {
  overflow-wrap: anywhere;
  line-height: 1.75;
}
.preview-article :deep(h1),
.preview-article :deep(h2),
.preview-article :deep(h3),
.preview-article :deep(h4),
.preview-article :deep(h5),
.preview-article :deep(h6) {
  margin: 1.35em 0 0.5em;
  font-weight: 650;
  line-height: 1.3;
  color: var(--pv-heading);
}
.preview-article :deep(h1) {
  font-size: 1.75rem;
}
.preview-article :deep(h2) {
  font-size: 1.4rem;
}
.preview-article :deep(h3) {
  font-size: 1.15rem;
}
.preview-article :deep(p),
.preview-article :deep(figure),
.preview-article :deep(pre),
.preview-article :deep(blockquote),
.preview-article :deep(table) {
  margin: 0.9em 0;
}
.preview-article :deep(ul),
.preview-article :deep(ol) {
  margin: 0.8em 0;
  padding-inline-start: 1.5em;
}
.preview-article :deep(ul) {
  list-style: disc;
}
.preview-article :deep(ol) {
  list-style: decimal;
}
.preview-article :deep(blockquote) {
  border-inline-start: 3px solid var(--pv-quote-border);
  padding-inline-start: 1em;
  color: var(--pv-quote-text);
}
.preview-article :deep(pre) {
  overflow-x: auto;
  border: 1px solid var(--pv-border);
  border-radius: 0.75rem;
  background: var(--pv-pre-bg);
  color: var(--pv-pre-text);
  padding: 0.875rem 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
}
.preview-article :deep(pre code) {
  background: transparent;
  padding: 0;
  font-size: inherit;
  color: inherit;
}
.preview-article :deep(:not(pre) > code) {
  border-radius: 0.375rem;
  background: var(--pv-inline-code-bg);
  padding: 0.125rem 0.375rem;
  font-size: 0.875em;
}
.preview-article :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
}
.preview-article :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
}
.preview-article :deep(td),
.preview-article :deep(th) {
  border: 1px solid var(--pv-border);
  padding: 0.5rem 0.75rem;
}
.preview-article :deep(a) {
  text-decoration: underline;
}
</style>
