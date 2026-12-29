export interface StudioComment {
  id: string;
  parent: string | null;
  author: string;
  avatarUrl: string | null;
  message: string;
  createdAt: string;
  threadTitle: string;
  threadUrl: string | null;
  isAdmin: boolean;
  status?: string;
}

export interface StudioCommentPage {
  total: number;
  comments: StudioComment[];
  nextCursor: string | null;
}
