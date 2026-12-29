import type {
  Photo,
  UnsplashPhoto,
  UnsplashSearchResponse,
} from "#shared/types/unsplash";

export function useUnsplash() {
  // Search State
  const query = ref("");
  const photos = ref<UnsplashPhoto[]>([]);

  // Pagination State
  const page = ref(1);
  const perPage = ref(20);

  const total = ref(0);
  const totalPages = ref(0);

  // Request State
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Request Control
  let requestId = 0;

  // Computed State
  const hasMore = computed(() => {
    return page.value < totalPages.value;
  });

  const isEmpty = computed(() => {
    return (
      !loading.value &&
      !error.value &&
      query.value.trim() !== "" &&
      photos.value.length === 0
    );
  });

  // Fetch Photos
  async function fetchPhotos(targetPage = 1, append = false) {
    const keyword = query.value.trim();

    if (!keyword) return;

    const currentRequest = ++requestId;

    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch<UnsplashSearchResponse>(
        "/api/media/unsplash/search",
        {
          method: "GET",

          query: {
            query: keyword,
            page: targetPage,
            per_page: perPage.value,
          },
        },
      );

      // Ignore outdated requests
      if (currentRequest !== requestId) return;

      if (append) {
        const existingIds = new Set(photos.value.map((photo) => photo.id));

        const newPhotos = response.results.filter(
          (photo) => !existingIds.has(photo.id),
        );

        photos.value.push(...newPhotos);
      } else {
        photos.value = response.results;
      }

      page.value = targetPage;
      total.value = response.total;
      totalPages.value = response.total_pages;
    } catch (err: unknown) {
      if (currentRequest !== requestId) return;

      const fetchError = err as {
        statusCode?: number;
        status?: number;
      };

      const status = fetchError.statusCode ?? fetchError.status;

      error.value =
        status === 429
          ? "Unsplash API rate limit exceeded."
          : "Failed to load photos from Unsplash.";
    } finally {
      if (currentRequest === requestId) {
        loading.value = false;
      }
    }
  }

  // Search Photos
  async function search(keyword: string) {
    reset();

    query.value = keyword.trim();

    if (!query.value) return;

    await fetchPhotos(1);
  }
  // Track Download
  async function trackDownload(
    photo: Pick<Photo, "id" | "downloadLocation">,
  ): Promise<boolean> {
    if (!photo.id || !photo.downloadLocation) {
      return false;
    }

    try {
      const response = await $fetch<{
        success: boolean;
        id: string;
      }>("/api/media/unsplash/download", {
        method: "POST",

        body: {
          id: photo.id,
          downloadLocation: photo.downloadLocation,
        },

        timeout: 15000,
        retry: 0,
      });

      return response.success === true;
    } catch {
      console.warn("[Unsplash] Download tracking failed:", photo.id);

      return false;
    }
  }
  // Load More
  async function loadMore() {
    if (loading.value || !hasMore.value) return;

    await fetchPhotos(page.value + 1, true);
  }

  // Reset State
  function reset() {
    requestId++;

    query.value = "";
    photos.value = [];

    page.value = 1;
    total.value = 0;
    totalPages.value = 0;

    loading.value = false;
    error.value = null;
  }

  return {
    // Search
    query,
    photos,

    // Pagination
    page,
    perPage,
    total,
    totalPages,
    hasMore,

    // Request State
    loading,
    error,
    isEmpty,

    // Methods
    search,
    loadMore,
    trackDownload,
    reset,
  };
}
