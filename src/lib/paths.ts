export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildPostPath(date: string, slug: string): string {
  return `_posts/${date}-${slugify(slug)}.md`;
}

export function buildImageFolder(slug: string): string {
  return `assets/posts/${slugify(slug)}`;
}

export function buildImagePath(slug: string, fileName: string): string {
  const safeFileName = fileName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9가-힣._-]/g, "");

  return `/${buildImageFolder(slug)}/${safeFileName}`;
}
