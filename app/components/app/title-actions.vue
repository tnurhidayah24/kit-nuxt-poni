<template>
  <div class="mb-3.5 flex min-w-0 gap-x-4">
    <AppButtonSquare
      id="button-collapse-sidebar"
      :aria-label="
        isSidebarCollapsed ? $t('nav.show') : $t('nav.hide')
      "
      :title="
        isSidebarCollapsed ? $t('nav.show') : $t('nav.hide')
      "
      :aria-expanded="!isSidebarCollapsed"
      class="hidden shrink-0 rounded-xl lg:inline-flex"
      @click="toggleSidebar"
    >
      <SvgIconRight
        class="h-4 w-4 transition-transform"
        :class="{ 'rotate-180': !isSidebarCollapsed }"
      />
    </AppButtonSquare>
    <AppGlobalNotice />
    <slot />
  </div>
</template>

<script setup lang="ts">
import AppGlobalNotice from "./global-notice.vue";

const isSidebarCollapsed = useState("sidebar-collapsed", () => false);

function toggleSidebar() {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
}
</script>
