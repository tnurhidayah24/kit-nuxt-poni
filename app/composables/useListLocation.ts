import { listValue } from "#shared/utils/studio-navigation";

type Field = string | number | boolean;

export function useListLocation(
  fields: Record<string, Ref<Field>>,
  options: Record<string, readonly string[]> = {},
  search?: Ref<string>,
  debounce = false,
) {
  const router = useRouter();
  const route = useRoute();
  const path = route.path;
  const defaults = Object.entries(fields).map(([key, field]) =>
    ({ key, field, initial: field.value }));
  const term = ref("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let restoring = false;
  let ownTarget = "";

  function restore() {
    if (route.path !== path) return;
    if (route.fullPath === ownTarget) {
      ownTarget = "";
      return;
    }
    restoring = true;
    clearTimeout(timer);
    for (const { key, field, initial } of defaults) {
      field.value = listValue(route.query[key], initial, options[key]);
    }
    if (search) {
      const q = route.query.q;
      term.value = typeof q === "string" ? q.trim().slice(0, 100) : "";
      if (search.value.trim() !== term.value) search.value = term.value;
    }
    restoring = false;
  }
  restore();
  if (import.meta.client) {
    watch(() => route.fullPath, restore);
    if (search) watch(search, value => {
      if (restoring || router.currentRoute.value.path !== path) return;
      clearTimeout(timer);
      const apply = () => { term.value = value.trim().slice(0, 100); };
      if (debounce) timer = setTimeout(apply, 300);
      else apply();
    }, { flush: "sync" });
    onBeforeUnmount(() => clearTimeout(timer));

    const controls = defaults.filter(x => !["page", "lang", "view"].includes(x.key));
    watch([...controls.map(x => x.field), term], () => {
      if (!restoring && fields.page) fields.page.value = 1;
    }, { flush: "sync" });

    watch([...Object.values(fields), term], () => {
      const current = router.currentRoute.value;
      if (current.path !== path) return;
      const query = { ...current.query };
      for (const { key, field, initial } of defaults) {
        if (field.value === initial) delete query[key];
        else query[key] = String(field.value);
      }
      if (search) {
        if (term.value) query.q = term.value;
        else delete query.q;
      }
      const target = { path, query, hash: current.hash };
      const url = router.resolve(target).fullPath;
      if (url === current.fullPath) return;
      ownTarget = url;
      void router.replace(target).then(failure => {
        if (failure && ownTarget === url) ownTarget = "";
      });
    }, { flush: "post" });
  }
  return term;
}

export function useArticleScroll(ready: () => boolean) {
  const route = useRoute();
  const saved = useState<{ url: string; y: number } | null>("studio:return", () => null);
  onBeforeRouteLeave((to, from) => {
    saved.value = to.path.startsWith(from.path + "/")
      ? { url: from.fullPath, y: window.scrollY } : null;
  });
  let frame = 0;
  onMounted(() => {
    const point = saved.value;
    saved.value = null;
    if (!point || point.url !== route.fullPath) return;
    let remaining = 90;
    const restore = () => {
      if (route.fullPath !== point.url) return;
      if (--remaining && document.documentElement.scrollHeight < point.y + innerHeight)
        frame = requestAnimationFrame(restore);
      else window.scrollTo(0, point.y);
    };
    watchEffect(() => {
      if (ready() && !frame) frame = requestAnimationFrame(restore);
    }, { flush: "post" });
  });
  onBeforeUnmount(() => cancelAnimationFrame(frame));
}
