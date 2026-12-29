<template>
  <button
    type="button"
    :aria-label="switchLabel"
    :title="switchLabel"
    :aria-disabled="!canToggle"
    :aria-pressed="isDark"
    class="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-white/3 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-white/[0.07]"
    @click="toggleTheme"
  >
    <SvgIconSun
      v-show="isDark"
      class="size-4 bg-transparent"
      aria-hidden="true"
    />
    <SvgIconMoon
      v-show="!isDark"
      class="size-4 bg-transparent"
      aria-hidden="true"
    />
  </button>
</template>

<script lang="ts" setup>
const colorMode = useColorMode();
const { t } = useI18n();
const mounted = ref(false);

onMounted(() => {
  mounted.value = true;
});

const isReady = computed(() => mounted.value && !colorMode.unknown);
const isDark = computed(() => isReady.value && colorMode.value === "dark");
const canToggle = computed(() => isReady.value && !colorMode.forced);
const switchLabel = computed(() =>
  t(isDark.value ? "theme.switchToLight" : "theme.switchToDark"),
);

function toggleTheme() {
  if (!canToggle.value) return;

  colorMode.preference = isDark.value ? "light" : "dark";
}
</script>

<style>
body {
  background-color: #fff;
  color: rgba(0, 0, 0, 0.8);
}
.dark body {
  background-color: #111519;
  color: #ebf4f1;
}
</style>
