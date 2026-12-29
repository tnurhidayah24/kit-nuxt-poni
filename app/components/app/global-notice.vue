<template>
  <ClientOnly>
    <div v-if="expired || notice" class="min-w-0 max-w-full space-y-2">
      <AppNotification v-if="expired" variant="warning">
        <p>{{ $t("studio.expired") }}</p>
        <div class="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
          <a :href="login" target="_blank" rel="noopener" class="underline hover:opacity-80">{{ $t("studio.login") }}</a>
          <button type="button" :disabled="checking" class="cursor-pointer underline hover:opacity-80 disabled:opacity-50" @click="verifySession">{{ $t("studio.resume") }}</button>
        </div>
      </AppNotification>
      <AppNotification v-if="notice" :variant="notice.variant" dismissible @close="notice = null">
        {{ notice.message }}
      </AppNotification>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { studioSessionKey } from "~/composables/useStudioFeedback";

const session = inject(studioSessionKey);
if (!session) throw new Error("Missing Studio session provider");
const { notice, expired, checking, login, verifySession } = session;
</script>
