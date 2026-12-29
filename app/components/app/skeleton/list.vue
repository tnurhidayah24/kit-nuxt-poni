<template>
  <div role="status" aria-busy="true" :aria-label="ariaLabel ?? $t('common.loadingList')">
    <span class="sr-only">{{ ariaLabel ?? $t('common.loadingList') }}</span>

    <AppSkeletonListItem
      v-for="itemIndex in count"
      :key="itemIndex"
      :badge-count="badgeCount"
      :action-count="actionCount"
      :show-description="showDescription"
      :show-meta="showMeta"
      :show-actions="showActions"
    />

    <div
      v-if="showPagination"
      aria-hidden="true"
      class="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <AppSkeletonBase class="h-4 w-44 rounded" />
      <div class="flex items-center gap-2">
        <AppSkeletonBase class="h-8 w-20 rounded-lg" />
        <AppSkeletonBase class="h-8 w-8 rounded-lg" />
        <AppSkeletonBase class="h-8 w-8 rounded-lg" />
        <AppSkeletonBase class="h-8 w-20 rounded-lg" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
withDefaults(
  defineProps<{
    count?: number;
    badgeCount?: number;
    actionCount?: number;
    showDescription?: boolean;
    showMeta?: boolean;
    showActions?: boolean;
    showPagination?: boolean;
    ariaLabel?: string;
  }>(),
  {
    count: 5,
    badgeCount: 2,
    actionCount: 3,
    showDescription: true,
    showMeta: true,
    showActions: true,
    showPagination: true,
  },
);
</script>
