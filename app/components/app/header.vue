<template>
  <header
    class="sticky top-0 z-30 flex h-20 w-full items-center justify-between gap-2 bg-white px-4 select-none dark:bg-[#111519] sm:h-24 sm:gap-4 sm:px-8"
  >
    <NuxtLink
      :to="localePath('/')"
      class="flex min-w-0 shrink-0 items-center"
      :aria-label="brand.name"
    >
      <span class="site-title inline-block text-xl font-bold tracking-tight text-primary dark:text-white sm:text-2xl">
        {{ brand.wordmark }}<span class="text-secondary">.</span>
      </span>
    </NuxtLink>

    <div class="hidden min-w-0 max-w-md flex-1 justify-center lg:flex">
      <DataSearch
        v-model="searchQuery"
        :placeholder="searchPlaceholder"
        :label="searchLabel"
        class="flex w-full"
      />
    </div>

    <div class="flex shrink-0 items-center gap-2 sm:gap-3">
      <NuxtLink
        to="/"
        class="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-primary dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white sm:inline-flex"
      >
        <span aria-hidden="true">←</span>
        <span>{{ $t("nav.viewSite") }}</span>
      </NuxtLink>
      <AppLangSwitcher />
      <AppDarkMode />
    </div>
  </header>
</template>

<script lang="ts" setup>
const localePath = useLocalePath();
const { brand } = useAppConfig();
const { searchQuery, searchLabel, searchPlaceholder } = useDataSearch();
</script>

<style scoped>
.site-title::after {
  max-width: 45%;
  margin-top: 2px;
  height: 3px;
  display: block;
  content: "";
  border-radius: 1000px;
  background: rgba(58, 76, 106, 1);
  animation: expand-title-line 1.2s ease-in-out;
}

.dark .site-title::after {
  background: #ebf4f1;
}

@keyframes expand-title-line {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
</style>
