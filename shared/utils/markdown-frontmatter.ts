/** Split the first two delimiter lines without rewriting the original prefix. */
export function splitMarkdownFrontmatter(markdown: string): {
  frontmatter: string;
  body: string;
} {
  const delimiters = markdown.matchAll(/^---[ \t]*(?:\r?\n|$)/gm);
  const opening = delimiters.next().value;
  const closing = delimiters.next().value;

  if (!opening || opening.index !== 0 || !closing || closing.index === undefined) {
    throw new Error("Invalid Markdown front matter.");
  }

  const bodyOffset = closing.index + closing[0].length;
  return {
    frontmatter: markdown.slice(0, bodyOffset),
    body: markdown.slice(bodyOffset),
  };
}

export function replaceMarkdownBody(markdown: string, body: string): string {
  if (body.includes("\0")) {
    throw new Error("Invalid Markdown body.");
  }

  const { frontmatter } = splitMarkdownFrontmatter(markdown);
  if (body && !frontmatter.endsWith("\n")) {
    throw new Error("Markdown front matter has no body separator.");
  }
  return frontmatter + body;
}
