<template>
  <div
    class="relative min-h-screen bg-white text-primary transition-colors dark:bg-[#111519] dark:text-[#ebf4f1]"
  >
    <AppHeader />
    <div class="lg:flex">
      <AppSidebar :class="{ 'lg:hidden': isSidebarCollapsed }" />
      <div class="relative min-w-0 flex-1">
        <div class="px-4 py-4 sm:px-6 lg:hidden">
          <DataSearch
            v-model="searchQuery"
            :placeholder="searchPlaceholder"
            :label="searchLabel"
            class="flex w-full"
          />
        </div>
        <main class="min-w-0 flex-1 px-4 pb-8 sm:px-6 lg:px-8 lg:py-6">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const route = useRoute();

const { searchQuery, clearSearch, searchLabel, searchPlaceholder } =
  useDataSearch();

const isSidebarCollapsed = useState("sidebar-collapsed", () => false);

watch(
  () => route.path,
  () => {
    isSidebarCollapsed.value = route.meta.collapseSidebar === true;
  },
  {
    immediate: true,
  },
);

watch(
  () => route.path,
  () => {
    if (!/\/(posts|users|category|comment)\/?$/.test(route.path)) clearSearch();
  },
);
</script>

<style scoped></style>
