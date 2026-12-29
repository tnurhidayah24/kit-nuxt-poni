export type NotificationVariant =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "default";

export interface NotificationData {
  message: string;
  variant: NotificationVariant;
}
