export const listLifetime = {
  overview: 15_000,
  posts: 60_000,
  categories: 300_000,
  comments: 15_000,
  users: 60_000,
};

export type StudioResource = keyof typeof listLifetime;
export type ListQuery = Record<string, string | number | boolean | null>;

export function listKey(resource: StudioResource, query: ListQuery = {}) {
  return resource + ":" + JSON.stringify(Object.entries(query).sort(([a], [b]) => a.localeCompare(b)));
}

export function affectedLists(resources: StudioResource[]) {
  if (!resources.length) return Object.keys(listLifetime) as StudioResource[];
  const affected = new Set<StudioResource>(resources);
  if (affected.has("categories") || affected.has("users")) affected.add("posts");
  if (affected.has("posts") || affected.has("comments")) affected.add("overview");
  return [...affected];
}

export function validListSignal(value: unknown): value is StudioResource[] {
  return Array.isArray(value) && value.length > 0 && value.length <= Object.keys(listLifetime).length &&
    value.every(key => typeof key === "string" && Object.hasOwn(listLifetime, key));
}

export function createStudioCache(now = Date.now) {
  const entries = new Map<string, { value: unknown; time: number }>();
  const pending = new Map<string, Promise<unknown>>();

  function invalidate(...resources: StudioResource[]) {
    const affected = affectedLists(resources);
    for (const map of [entries, pending]) {
      for (const key of map.keys()) {
        if (!resources.length || affected.some((name) => key.startsWith(name + ":"))) {
          map.delete(key);
        }
      }
    }
  }

  function peek<T>(key: string, ttl: number) {
    const entry = entries.get(key);
    if (!entry || now() - entry.time >= ttl) return undefined;
    return entry.value as T;
  }

  function read<T>(key: string, ttl: number, loader: () => Promise<T>, force = false): Promise<T> {
    const flight = pending.get(key);
    if (flight) return flight as Promise<T>;
    const hit = peek<T>(key, ttl);
    if (!force && hit !== undefined) return Promise.resolve(hit);

    const request = Promise.resolve().then(() => {
      if (pending.get(key) !== request) throw new Error("Studio list invalidated");
      return loader();
    }).then((value) => {
      // A logout or mutation may have invalidated this request while it was running.
      if (pending.get(key) !== request) throw new Error("Studio list invalidated");
      entries.delete(key);
      entries.set(key, { value, time: now() });
      if (entries.size > 40) entries.delete(entries.keys().next().value!);
      return value;
    }).catch((error) => {
      if (pending.get(key) === request) {
        entries.delete(key);
        if ([401, 403].includes(error?.statusCode ?? error?.status)) invalidate();
      }
      throw error;
    }).finally(() => {
      if (pending.get(key) === request) pending.delete(key);
    });
    pending.set(key, request);
    return request;
  }

  return { read, peek, invalidate };
}
