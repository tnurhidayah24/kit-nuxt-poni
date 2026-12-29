import { computed, shallowRef } from "vue";

export function useDirtyState<T>(getSnapshot: () => T) {
  const baseline = shallowRef<string | null>(null);

  const isInitialized = computed(() => baseline.value !== null);

  const isDirty = computed(() => {
    if (baseline.value === null) return false;

    return JSON.stringify(getSnapshot()) !== baseline.value;
  });

  function captureSnapshot() {
    baseline.value = JSON.stringify(getSnapshot());
  }

  return {
    isDirty,
    isInitialized,
    captureSnapshot,
  };
}
