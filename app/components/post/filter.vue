<template>
  <DataFilter
    v-model="activeFilter"
    :options="filters"
    :label="$t('posts.filter')"
    scrollable
  />
</template>

<script lang="ts" setup>
import type { PostFilterValue } from "#shared/types/post";

const activeFilter = defineModel<PostFilterValue>({
  required: true,
});

const props = defineProps<{
  counts?: Record<PostFilterValue, number>;
}>();

const { t, n: formatCount } = useI18n();

const filters = computed(() => [
  {
    label: `${t("common.all")} (${props.counts ? formatCount(props.counts.all) : "—"})`,
    value: "all",
  },
  {
    label: `${t("common.published")} (${props.counts ? formatCount(props.counts.published) : "—"})`,
    value: "published",
  },
  {
    label: `${t("common.draft")} (${props.counts ? formatCount(props.counts.draft) : "—"})`,
    value: "draft",
  },
  {
    label: `AI (${props.counts ? formatCount(props.counts.ai) : "—"})`,
    value: "ai",
  },
  {
    label: `${t("common.trashed")} (${props.counts ? formatCount(props.counts.trash) : "—"})`,
    value: "trash",
  },
]);
</script>
