<template>
  <AppNotification :variant="stale ? 'warning' : 'error'">
    {{ message }} <span v-if="stale">{{ $t('common.previousData') }}</span>
    <button type="button" class="ml-2 underline disabled:opacity-50" :disabled="busy" @click="$emit('retry')">
      {{ $t(busy ? 'common.loading' : 'common.retry') }}
    </button>
  </AppNotification>
</template>

<script setup lang="ts">
defineProps<{ message: string; stale?: boolean; busy?: boolean }>();
defineEmits<{ retry: [] }>();
</script>
