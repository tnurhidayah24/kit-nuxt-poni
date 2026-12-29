<template>
  <nav
    :aria-label="$t('pagination.label')"
    class="flex flex-col gap-3 px-5 pt-4 pb-5 xl:flex-row xl:items-center xl:justify-between"
  >
    <!-- Pagination information -->
    <div class="flex flex-wrap items-center gap-3">
      <p class="text-sm text-slate-500 dark:text-slate-400">
        {{ $t('pagination.range', { start: $n(startItem), end: $n(endItem), total: $n(safeTotal), item: itemLabel ?? $t('pagination.items') }) }}
      </p>

      <select
        :value="safePageSize"
        :disabled="disabled"
        :aria-label="$t('pagination.size')"
        class="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#111519] dark:text-slate-300"
        @change="handlePageSizeChange"
      >
        <option v-for="option in sizeOptions" :key="option" :value="option">
          {{ option }} {{ $t('pagination.perPage') }}
        </option>
      </select>
    </div>

    <!-- Pagination controls -->
    <div
      class="flex flex-wrap items-center justify-between gap-2 sm:justify-end"
    >
      <AppButtonSecondary
        to=""
        type="button"
        :disabled="disabled || safePage <= 1"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        @click="goToPage(safePage - 1)"
      >
        {{ $t('pagination.previous') }}
      </AppButtonSecondary>

      <div class="flex flex-wrap items-center gap-1">
        <template
          v-for="(item, index) in visiblePages"
          :key="item === 'ellipsis' ? `ellipsis-${index}` : item"
        >
          <span
            v-if="item === 'ellipsis'"
            aria-hidden="true"
            class="px-2 text-sm text-slate-400"
          >
            ...
          </span>

          <AppButtonPrimary
            v-else-if="item === safePage"
            to=""
            type="button"
            aria-current="page"
            :aria-label="$t('pagination.page', { page: item })"
            :disabled="disabled"
          >
            {{ item }}
          </AppButtonPrimary>

          <AppButtonSecondary
            v-else
            to=""
            type="button"
            :aria-label="$t('pagination.page', { page: item })"
            :disabled="disabled"
            class="disabled:cursor-not-allowed disabled:opacity-50"
            @click="goToPage(item)"
          >
            {{ item }}
          </AppButtonSecondary>
        </template>
      </div>

      <AppButtonSecondary
        to=""
        type="button"
        :disabled="disabled || safePage >= totalPages"
        class="disabled:cursor-not-allowed disabled:opacity-50"
        @click="goToPage(safePage + 1)"
      >
        {{ $t('pagination.next') }}
      </AppButtonSecondary>
    </div>
  </nav>
</template>

<script lang="ts" setup>
type PaginationItem = number | "ellipsis";

const props = withDefaults(
  defineProps<{
    total: number;
    itemLabel?: string;
    pageSizeOptions?: number[];
    disabled?: boolean;
  }>(),
  {
    pageSizeOptions: () => [5, 10, 20, 50],
    disabled: false,
  },
);

const page = defineModel<number>("page", {
  required: true,
});

const pageSize = defineModel<number>("pageSize", {
  required: true,
});

const safeTotal = computed(() => {
  return Number.isFinite(props.total)
    ? Math.max(0, Math.floor(props.total))
    : 0;
});

const safePageSize = computed(() => {
  return Number.isFinite(pageSize.value)
    ? Math.max(1, Math.floor(pageSize.value))
    : 10;
});

const sizeOptions = computed(() => {
  const options = props.pageSizeOptions.filter(
    (option) => Number.isInteger(option) && option > 0,
  );

  return [...new Set([...options, safePageSize.value])].sort((a, b) => a - b);
});

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(safeTotal.value / safePageSize.value));
});

const safePage = computed(() => {
  const current = Number.isFinite(page.value) ? Math.floor(page.value) : 1;

  return Math.min(Math.max(current, 1), totalPages.value);
});

const startItem = computed(() => {
  if (safeTotal.value === 0) return 0;

  return (safePage.value - 1) * safePageSize.value + 1;
});

const endItem = computed(() => {
  return Math.min(safePage.value * safePageSize.value, safeTotal.value);
});

const visiblePages = computed<PaginationItem[]>(() => {
  const total = totalPages.value;
  const current = safePage.value;

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  if (current <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", total];
  }

  if (current >= total - 3) {
    return [1, "ellipsis", total - 4, total - 3, total - 2, total - 1, total];
  }

  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
});

function goToPage(value: number) {
  if (props.disabled) return;

  if (
    !Number.isInteger(value) ||
    value < 1 ||
    value > totalPages.value ||
    value === safePage.value
  ) {
    return;
  }

  page.value = value;
}

function handlePageSizeChange(event: Event) {
  if (props.disabled) return;

  const target = event.target as HTMLSelectElement;
  const value = Number(target.value);

  if (!sizeOptions.value.includes(value) || value === safePageSize.value) {
    return;
  }

  pageSize.value = value;
  page.value = 1;
}
</script>
