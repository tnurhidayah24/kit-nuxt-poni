export type UserFilterValue =
  | "all"
  | "admin"
  | "user"
  | "verified"
  | "unverified"
  | "disabled";

export interface UserListItem {
  id: string;
  version: string;
  disabled_reason: string | null;
  last_login_at: string | null;
  disabled_at: string | null;
  display_name: string;
  email: string;
  role: string;
  email_verified: boolean;
  has_password: boolean;
  providers: string[];
  created_at: string;
  updated_at: string;
}

export interface UserListResponse {
  items: UserListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts: Record<UserFilterValue, number>;
}
