import matter from "gray-matter";
import type { BlogPost, PostMeta } from "../types";

const fallbackMeta: PostMeta = {
  title: "",
  slug: "",
  tags: [],
  coverImage: "",
  published: false,
  createdAt: "",
  updatedAt: ""
};

function normalizeMeta(data: Record<string, unknown>): PostMeta {
  return {
    title: String(data.title ?? fallbackMeta.title),
    slug: String(data.slug ?? fallbackMeta.slug),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    coverImage: String(data.coverImage ?? fallbackMeta.coverImage),
    published: Boolean(data.published ?? fallbackMeta.published),
    createdAt: String(data.createdAt ?? fallbackMeta.createdAt),
    updatedAt: String(data.updatedAt ?? fallbackMeta.updatedAt)
  };
}

export function parseMarkdownPost(path: string, sha: string | undefined, markdown: string): BlogPost {
  const parsed = matter(markdown);

  return {
    path,
    sha,
    meta: normalizeMeta(parsed.data),
    body: parsed.content.trimStart()
  };
}

export function serializeMarkdownPost(meta: PostMeta, body: string): string {
  return matter.stringify(body.trimStart(), {
    title: meta.title,
    slug: meta.slug,
    tags: meta.tags,
    coverImage: meta.coverImage,
    published: meta.published,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt
  });
}
