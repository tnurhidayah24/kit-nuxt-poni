<template>
  <div
    class="relative isolate flex h-dvh flex-col overflow-hidden bg-slate-50 text-primary transition-colors dark:bg-[#111519] dark:text-[#ebf4f1]"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div
        class="absolute -top-48 -left-48 h-120 w-120 rounded-full bg-secondary/10 blur-3xl dark:bg-secondary/5"
      />
      <div
        class="absolute -right-48 -bottom-48 h-120 w-120 rounded-full bg-primary/10 blur-3xl dark:bg-primary/10"
      />
    </div>

    <header class="flex w-full items-center justify-between px-6 py-5 sm:px-10">
      <span class="text-sm font-bold tracking-widest uppercase">
        {{ brand.wordmark }}.
      </span>
      <div class="flex items-center gap-2 sm:gap-3">
        <AppLangSwitcher />
        <AppDarkMode />
      </div>
    </header>

    <main
      class="flex min-h-0 flex-1 items-start justify-center overflow-y-auto px-5 py-5 sm:px-8"
    >
      <slot />
    </main>

    <footer
      class="px-5 py-6 text-center text-xs text-slate-500 dark:text-slate-400"
    >
      &copy; {{ currentYear }} {{ brand.name }}. {{ $t("auth.rights") }}
    </footer>
  </div>
</template>

<script lang="ts" setup>
const { brand } = useAppConfig();
const currentYear = new Date().getFullYear();
</script>
