import type {
  NotificationData,
  NotificationVariant,
} from "#shared/types/notification";

export function useNotification(duration = 5000) {
  const notification = ref<NotificationData | null>(null);

  let timer: ReturnType<typeof setTimeout> | null = null;

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function clearNotification() {
    clearTimer();

    notification.value = null;
  }

  function showNotification(
    message: string,
    variant: NotificationVariant = "default",
  ) {
    clearTimer();

    notification.value = {
      message,
      variant,
    };

    if (import.meta.client && duration > 0) {
      timer = setTimeout(() => {
        clearNotification();
      }, duration);
    }
  }

  function notifySuccess(message: string) {
    showNotification(message, "success");
  }

  function notifyError(message: string) {
    showNotification(message, "error");
  }

  function notifyWarning(message: string) {
    showNotification(message, "warning");
  }

  function notifyInfo(message: string) {
    showNotification(message, "info");
  }

  onScopeDispose(clearTimer);

  return {
    notification,
    showNotification,
    clearNotification,
    notifySuccess,
    notifyError,
    notifyWarning,
    notifyInfo,
  };
}
