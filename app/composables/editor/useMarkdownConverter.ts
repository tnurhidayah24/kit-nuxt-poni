import { marked } from "marked";
import DOMPurify from "dompurify";

export function useMarkdownConverter() {
  // ==========================================
  // MARKDOWN TO HTML
  // ==========================================

  function renderMarkdown(markdown: string): string {
    return marked.parse(markdown, {
      async: false,
      gfm: true,
    });
  }

  function markdownToPreviewHtml(markdown: string): string {
    if (!markdown) return "";

    return DOMPurify.sanitize(renderMarkdown(markdown), {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["form", "input", "button", "select", "textarea", "iframe", "object", "embed", "video", "audio", "style"],
      FORBID_ATTR: ["href", "action", "formaction", "style", "autofocus", "contenteditable"],
    });
  }

  return {
    markdownToPreviewHtml,
  };
}
