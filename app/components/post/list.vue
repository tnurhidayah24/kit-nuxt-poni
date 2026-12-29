<template>
  <div class="min-w-0">
    <template v-if="posts.length > 0">
      <!-- Select-all bar for smaller screens -->
      <div
        v-if="!readOnly"
        class="flex items-center gap-2.5 border-b border-slate-200 py-2.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400 xl:hidden"
      >
        <AppCheckbox
          :checked="allSelected"
          :indeterminate="isIndeterminate"
          :aria-label="$t('posts.selectAll')"
          @change="emit('toggle-all')"
        />
        <span>{{ $t('posts.allHere') }}</span>
      </div>

      <!-- Desktop table header -->
      <div
        class="hidden border-b border-slate-200 py-3 text-xs font-semibold tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400 xl:grid xl:items-center xl:gap-4"
        :class="
          readOnly
            ? 'xl:grid-cols-[minmax(0,1fr)_8rem_8rem_8.5rem_13rem]'
            : 'xl:grid-cols-[2rem_minmax(0,1fr)_8rem_8rem_8.5rem_13rem]'
        "
      >
        <div v-if="!readOnly" class="flex items-center justify-center">
          <AppCheckbox
            :checked="allSelected"
            :indeterminate="isIndeterminate"
            :aria-label="$t('posts.selectAll')"
            @change="emit('toggle-all')"
          />
        </div>
        <span>{{ $t('posts.title') }}</span>
        <span>{{ $t('posts.author') }}</span>
        <span>{{ $t('common.status') }}</span>
        <span>{{ $t('common.modified') }}</span>
        <span>{{ $t('common.actions') }}</span>
      </div>

      <div>
        <PostListItem
          v-for="post in posts"
          :key="post.id"
          :post="post"
          :selected="selectedIdSet.has(post.id)"
          :read-only="readOnly"
          :preview-language="previewLanguage"
          @toggle-select="emit('toggle-select', $event)"
          @action="handleAction"
        />
      </div>

      <div class="pt-3">
        <DataPagination
          v-model:page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :item-label="$t('posts.item', total)"
        />
      </div>
    </template>

    <DataEmpty
      v-else
      :title="emptyState.title"
      :description="emptyState.description"
    >
      <template #icon>
        <SvgIconSearch v-if="isSearching" class="h-7 w-7 fill-slate-400" />
        <SvgIconInbox v-else-if="activeFilter === 'all'" class="h-7 w-7" />
        <SvgIconFileCheck
          v-else-if="activeFilter === 'published'"
          class="h-7 w-7"
        />
        <SvgIconFileText v-else-if="activeFilter === 'draft'" class="h-7 w-7" />
        <SvgIconSparkles v-else-if="activeFilter === 'ai'" class="h-7 w-7" />
        <SvgIconImageOff
          v-else-if="activeFilter === 'noThumbnail'"
          class="h-7 w-7"
        />
        <SvgIconTrash v-else-if="activeFilter === 'trash'" class="h-7 w-7" />
      </template>

      <template v-if="activeFilter === 'all' && !isSearching" #action>
        <AppButtonLinkPrimary to="/posts/new">
          <template #icon>
            <SvgIconPlus class="w-5" />
          </template>

          {{ $t('posts.write') }}
        </AppButtonLinkPrimary>
      </template>
    </DataEmpty>
  </div>
</template>

<script lang="ts" setup>
import type {
  PostListData,
  PostActionType,
  PostFilterValue,
} from "#shared/types/post";
import type { PostLanguage } from "#shared/types/post-detail";

const { t } = useI18n();

const currentPage = defineModel<number>("page", {
  required: true,
});

const pageSize = defineModel<number>("pageSize", {
  required: true,
});

const props = withDefaults(
  defineProps<{
    posts: PostListData[];
    total: number;
    selectedIds?: string[];
    activeFilter?: PostFilterValue;
    searchQuery?: string;
    readOnly?: boolean;
    previewLanguage?: PostLanguage;
  }>(),
  {
    selectedIds: () => [],
    activeFilter: "all",
    searchQuery: "",
    previewLanguage: "id",
  },
);

const isSearching = computed(() => {
  return props.searchQuery.trim().length > 0;
});

const selectedIdSet = computed(() => new Set(props.selectedIds));

const selectedOnPageCount = computed(
  () => props.posts.filter((post) => selectedIdSet.value.has(post.id)).length,
);

const allSelected = computed(
  () =>
    props.posts.length > 0 && selectedOnPageCount.value === props.posts.length,
);

const isIndeterminate = computed(
  () =>
    selectedOnPageCount.value > 0 &&
    selectedOnPageCount.value < props.posts.length,
);

const desktopSelectAllRef = ref<HTMLInputElement | null>(null);
const mobileSelectAllRef = ref<HTMLInputElement | null>(null);

watchEffect(() => {
  if (desktopSelectAllRef.value) {
    desktopSelectAllRef.value.indeterminate = isIndeterminate.value;
  }
  if (mobileSelectAllRef.value) {
    mobileSelectAllRef.value.indeterminate = isIndeterminate.value;
  }
});

const emit = defineEmits<{
  action: [id: string, action: PostActionType];
  "toggle-select": [id: string];
  "toggle-all": [];
}>();

const emptyStates = computed<Record<
  PostFilterValue,
  {
    title: string;
    description: string;
  }
>>(() => ({
  all: {
    title: t("posts.empty"),
    description: t("posts.start"),
  },
  published: {
    title: t("posts.noPublished"),
    description: t("posts.publishedHint"),
  },
  draft: {
    title: t("posts.noDrafts"),
    description: t("posts.draftHint"),
  },
  ai: {
    title: t("posts.noAi"),
    description: t("posts.aiHint"),
  },
  noThumbnail: {
    title: t("posts.noImage"),
    description: t("posts.imageHint"),
  },
  trash: {
    title: t("common.emptyTrash"),
    description: t("posts.trashHint"),
  },
}));

const emptyState = computed(() => {
  if (isSearching.value) {
    return {
      title: t("posts.missing"),
      description: t("common.otherSearch"),
    };
  }

  return emptyStates.value[props.activeFilter] ?? emptyStates.value.all;
});

function handleAction(id: string, action: PostActionType) {
  emit("action", id, action);
}
</script>
