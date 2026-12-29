<template>
  <div
    aria-hidden="true"
    class="flex flex-col gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-6 dark:border-slate-800"
  >
    <div class="min-w-0 flex-1">
      <slot name="detail">
        <!-- Title & Badges -->
        <div class="flex min-w-0 flex-wrap items-center gap-2">
          <AppSkeletonBase class="h-5 w-52 max-w-full rounded-md sm:w-72" />
          <AppSkeletonBase
            v-for="badgeIndex in badgeCount"
            :key="badgeIndex"
            class="h-5 rounded-full"
            :class="badgeIndex === 1 ? 'w-16' : 'w-24'"
          />
        </div>

        <!-- Description -->
        <div v-if="showDescription" class="mt-2.5 space-y-2">
          <AppSkeletonBase class="h-3.5 w-full max-w-xl rounded" />
          <AppSkeletonBase class="h-3.5 w-4/5 max-w-md rounded" />
        </div>

        <!-- Category & Timestamp -->
        <template v-if="showMeta">
          <AppSkeletonBase class="mt-3 h-3 w-32 rounded" />
          <AppSkeletonBase class="mt-2 h-3 w-48 rounded" />
        </template>
      </slot>
    </div>

    <div
      v-if="showActions"
      class="flex flex-wrap items-center gap-2 sm:shrink-0"
    >
      <slot name="action">
        <AppSkeletonBase
          v-for="actionIndex in actionCount"
          :key="actionIndex"
          class="h-8 rounded-lg"
          :class="actionWidths[(actionIndex - 1) % actionWidths.length]"
        />
      </slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
withDefaults(
  defineProps<{
    badgeCount?: number;
    actionCount?: number;
    showDescription?: boolean;
    showMeta?: boolean;
    showActions?: boolean;
  }>(),
  {
    badgeCount: 2,
    actionCount: 3,
    showDescription: true,
    showMeta: true,
    showActions: true,
  },
);

const actionWidths = ["w-16", "w-14", "w-20", "w-28"];
</script>
