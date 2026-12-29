<template>
  <div id="app">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <ClientOnly>
      <AppConfirmModal
        :model-value="isPostExitOpen"
        :title="prompt ? $t('common.confirm') : $t('studio.leave')"
        :description="prompt || $t('studio.discard')"
        :cancel-label="$t('common.cancel')"
        :confirm-label="prompt ? $t('common.confirm') : $t('editor.leave')"
        variant="warning"
        size="sm"
        @update:model-value="onPostExitModalUpdate"
        @confirm="settlePostExit(true)"
      />
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
import { studioSessionKey, useStudioSession } from "~/composables/useStudioFeedback";
const { locale } = useI18n();
const { brand } = useAppConfig();
provide(studioSessionKey, useStudioSession());
const { prompt, isOpen: isPostExitOpen, settle: settlePostExit } =
  providePostExitConfirmation();

useHead(() => ({ title: brand.name, htmlAttrs: { lang: locale.value } }));

function onPostExitModalUpdate(open: boolean) {
  if (!open) settlePostExit(false);
}
</script>

<style>
::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-thumb {
  background: #666;
  border-radius: 10px;
}
</style>
