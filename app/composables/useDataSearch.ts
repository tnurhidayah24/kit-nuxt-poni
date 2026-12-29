export function useDataSearch() {
  const { t } = useI18n();
  const searchQuery = useState<string>("data-search-query", () => "");

  const route = useRoute();

  const searchLabel = computed(() => {
    const path = route.path;

    if (path === "/category" || path.startsWith("/category/")) {
      return t("nav.searchCategories");
    }

    if (path === "/media" || path.startsWith("/media/")) {
      return t("nav.searchMedia");
    }

    if (path === "/comment" || path.startsWith("/comment/")) {
      return t("nav.searchComments");
    }

    if (path === "/users" || path.startsWith("/users/")) {
      return t("nav.searchUsers");
    }

    return t("nav.searchPosts");
  });

  const searchPlaceholder = computed(() => `${searchLabel.value}...`);

  function clearSearch() {
    searchQuery.value = "";
  }

  return {
    searchQuery,
    searchLabel,
    searchPlaceholder,
    clearSearch,
  };
}
