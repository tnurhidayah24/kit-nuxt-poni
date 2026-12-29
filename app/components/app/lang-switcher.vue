<template>
  <AppSelectSearch
    :model-value="locale"
    :options="languageOptions"
    align="right"
    :placeholder="$t('common.chooseLanguage')"
    :search-placeholder="$t('common.searchLanguage')"
    :aria-label="$t('common.chooseLanguage')"
    :show-badge-in-trigger="false"
    button-class="h-10 px-2.5 sm:px-3"
    @update:model-value="changeLocale"
  >
    <template #label>
      <span class="sm:hidden">{{ locale.toUpperCase() }}</span>
      <span class="hidden sm:inline">{{ currentLanguageLabel }}</span>
    </template>
  </AppSelectSearch>
</template>

<script lang="ts" setup>
const { locale, locales, setLocale } = useI18n();

const languageOptions = computed(() =>
  locales.value.map((item) => ({
    value: item.code,
    label: item.name || item.code.toUpperCase(),
    badge: item.code,
  })),
);

const currentLanguageLabel = computed(
  () =>
    languageOptions.value.find((item) => item.value === locale.value)?.label ||
    locale.value.toUpperCase(),
);

function changeLocale(code: string) {
  setLocale(code as typeof locale.value);
}
</script>
