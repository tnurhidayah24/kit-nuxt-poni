import type { PostTranslation } from "../types/post-detail";
export type RevisionText = {
  language: string; title: string; description: string; slug: string;
  seoTitle: string; seoDescription: string; body: string;
};
export type Revision = {
  layout: string; categories: string[] | null; thumbnail: PostTranslation["thumbnail"];
  translations: RevisionText[];
};

export function revisionLines(revision: Revision) {
  const lines = [
    "Layout · " + revision.layout,
    "Categories · " + (revision.categories ?? []).join(", "),
    "Thumbnail · " + JSON.stringify(revision.thumbnail),
  ];
  for (const tr of [...revision.translations].sort((a,b) => a.language.localeCompare(b.language))) {
    lines.push("[" + tr.language.toUpperCase() + "]", tr.title, tr.description, tr.slug,
      tr.seoTitle, tr.seoDescription);
    for (const line of tr.body.split(/\r?\n/)) lines.push(line);
  }
  return lines;
}

// Bound memory for long Markdown documents. Large changed blocks use a single replacement.
export function diffLines(a: string[], b: string[]) {
  let start = 0, endA = a.length, endB = b.length;
  while (start < endA && start < endB && a[start] === b[start]) start++;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  const n = endA - start, m = endB - start;
  const rows: { sign: string; text: string }[] = [];
  if (!n || !m || (n + 1) * (m + 1) > 500000) {
    if (n) rows.push({ sign: "-", text: a.slice(start, endA).join("\n") });
    if (m) rows.push({ sign: "+", text: b.slice(start, endB).join("\n") });
    return rows;
  }
  const width = m + 1;
  const scores = new Uint32Array((n + 1) * width);
  for (let i = n-1; i >= 0; i--) for (let j = m-1; j >= 0; j--) {
    const k = i * width + j;
    scores[k] = a[start+i] === b[start+j] ? scores[k+width+1]! + 1
      : Math.max(scores[k+width]!, scores[k+1]!);
  }
  let i = 0, j = 0;
  while (i < n || j < m) {
    const k = i * width + j;
    if (i < n && j < m && a[start+i] === b[start+j]) { i++; j++; continue; }
    if (i < n && (j === m || scores[k+width]! >= scores[k+1]!))
      rows.push({ sign: "-", text: a[start+i++]! });
    else rows.push({ sign: "+", text: b[start+j++]! });
  }
  return rows;
}
