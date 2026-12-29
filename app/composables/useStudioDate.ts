export function useStudioDate() {
  const { locale } = useI18n();
  const date = computed(() => new Intl.DateTimeFormat(locale.value, {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }));
  const time = computed(() => new Intl.DateTimeFormat(locale.value, {
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }));

  function formatDate(value: string) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "—" : date.value.format(parsed);
  }

  function formatTime(value: string) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : `${time.value.format(parsed)} WIB`;
  }

  return { formatDate, formatTime };
}
