<template>
  <div class="grid grid-cols-3 gap-2">
    <button
      v-for="option in layoutOptions"
      :key="option.value"
      type="button"
      :aria-pressed="model === option.value"
      class="group flex min-w-0 cursor-pointer flex-col items-center gap-2"
      @click="model = option.value"
    >
      <!-- Layout Preview -->
      <div
        class="w-full rounded-lg border p-2 transition"
        :class="
          model === option.value
            ? 'border-primary bg-slate-100 dark:border-slate-400 dark:bg-slate-800'
            : 'border-slate-200 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-500'
        "
      >
        <div
          class="flex aspect-4/5 flex-col gap-1.5 rounded border border-slate-300 p-1.5 dark:border-slate-600"
        >
          <!-- Header -->
          <div class="h-2 shrink-0 rounded-sm bg-slate-400 dark:bg-slate-500" />

          <!-- Body -->
          <div class="flex min-h-0 flex-1 gap-1">
            <!-- Left Sidebar -->
            <div
              v-if="option.position === 'left'"
              class="w-1/4 shrink-0 space-y-1 rounded-sm bg-slate-100 p-1 dark:bg-slate-700"
            >
              <div
                v-for="line in 4"
                :key="line"
                class="h-0.5 rounded-full bg-slate-300 dark:bg-slate-500"
              />
            </div>

            <!-- Main Content -->
            <div class="min-w-0 flex-1 space-y-1">
              <div
                class="aspect-video rounded-sm bg-slate-300 dark:bg-slate-600"
              />

              <div
                v-for="line in 5"
                :key="line"
                class="h-0.5 rounded-full bg-slate-300 dark:bg-slate-600"
                :class="line === 5 ? 'w-2/3' : 'w-full'"
              />
            </div>

            <!-- Right Sidebar -->
            <div
              v-if="option.position === 'right'"
              class="w-1/4 shrink-0 space-y-1 rounded-sm bg-slate-100 p-1 dark:bg-slate-700"
            >
              <div
                v-for="line in 4"
                :key="line"
                class="h-0.5 rounded-full bg-slate-300 dark:bg-slate-500"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Layout Label -->
      <span
        class="text-center text-xs transition"
        :class="
          model === option.value
            ? 'font-semibold text-primary dark:text-slate-200'
            : 'text-slate-500 dark:text-slate-400'
        "
      >
        {{ $t('editor.' + option.position) }}
      </span>
    </button>
  </div>
</template>

<script lang="ts" setup>
import { postLayoutOptions as layoutOptions } from "#shared/utils/post-layout";

const model = defineModel<number>({
  required: true,
});
</script>
