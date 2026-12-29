import type { StudioComment } from "../types/comment";

export interface CommentTreeRow {
  comment: StudioComment;
  depth: number;
  missingParent: boolean;
}

export function buildCommentTree(comments: StudioComment[]): CommentTreeRow[] {
  const byId = new Map<string, StudioComment>();
  for (const comment of comments) {
    if (!byId.has(comment.id)) byId.set(comment.id, comment);
  }

  const children = new Map<string, StudioComment[]>();
  const roots: StudioComment[] = [];
  for (const comment of byId.values()) {
    if (!comment.parent || !byId.has(comment.parent) || comment.parent === comment.id) {
      roots.push(comment);
    } else {
      const siblings = children.get(comment.parent) ?? [];
      siblings.push(comment);
      children.set(comment.parent, siblings);
    }
  }

  const rows: CommentTreeRow[] = [];
  const visited = new Set<string>();
  function append(root: StudioComment) {
    const pending = [{ comment: root, depth: 0 }];
    while (pending.length) {
      const next = pending.pop()!;
      if (visited.has(next.comment.id)) continue;
      visited.add(next.comment.id);
      rows.push({
        ...next,
        missingParent: Boolean(next.comment.parent && !byId.has(next.comment.parent)),
      });
      const replies = children.get(next.comment.id) ?? [];
      for (let index = replies.length - 1; index >= 0; index--) {
        pending.push({ comment: replies[index]!, depth: next.depth + 1 });
      }
    }
  }
  for (const root of roots) append(root);
  // Keep malformed cycles visible rather than dropping comments.
  for (const comment of byId.values()) if (!visited.has(comment.id)) append(comment);
  return rows;
}
