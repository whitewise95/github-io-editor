import { slugify } from "./paths";
import type { BlogPost, PostMeta } from "../types";

const fallbackMeta: PostMeta = {
  title: "",
  slug: "",
  category: "etc",
  tags: [],
  coverImage: "",
  published: false,
  createdAt: "",
  updatedAt: ""
};

const knownCategories = [
  { value: "spring-batch", markers: ["spring-batch", "spring batch", "스프링배치"] },
  { value: "spring-ai", markers: ["spring-ai", "spring ai", "springai", "스프링 ai", "스프링ai"] },
  { value: "company-life", markers: ["company-life", "company life", "회사생활"] },
  { value: "java", markers: ["java"] },
  { value: "spring", markers: ["spring", "스프링"] }
];

const categoryLabels: Record<string, string> = {
  "company-life": "CompanyLife",
  java: "Java",
  spring: "Spring",
  "spring-ai": "SpringAI",
  "spring-batch": "SpringBatch",
  etc: "Etc"
};

function deriveMetaFromPath(path: string): Pick<PostMeta, "title" | "slug" | "createdAt" | "updatedAt"> {
  const fileName = path.split("/").pop()?.replace(/\.md$/, "") ?? "untitled";
  const match = fileName.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  const date = match?.[1] ?? "";
  const slug = match?.[2] ?? (slugify(fileName) || "untitled");

  return {
    title: slug
      .split("-")
      .filter(Boolean)
      .join(" "),
    slug,
    createdAt: date,
    updatedAt: date
  };
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseScalar(value: string): unknown {
  const trimmed = value.trim();

  if (trimmed === "true") {
    return true;
  }

  if (trimmed === "false") {
    return false;
  }

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) {
      return [];
    }

    return inner.split(",").map((item) => stripQuotes(item));
  }

  return stripQuotes(trimmed);
}

function formatList(values: string[]): string {
  return `[${values.map(formatListItem).join(", ")}]`;
}

function formatListItem(value: string): string {
  if (/^[A-Za-z0-9가-힣._-]+$/.test(value)) {
    return value;
  }

  return JSON.stringify(value);
}

function toStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).map((item) => item.trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => stripQuotes(item))
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeCategoryToken(value: string): string {
  return value.trim().toLowerCase().replace(/_/g, "-").replace(/\s+/g, "-");
}

function matchKnownCategory(value: string): string | undefined {
  const normalized = normalizeCategoryToken(value);
  const readable = value.trim().toLowerCase();

  return knownCategories.find((category) => {
    if (category.value === normalized) {
      return true;
    }

    return category.markers.some((marker) => readable.includes(marker) || normalized.includes(normalizeCategoryToken(marker)));
  })?.value;
}

function normalizeCategory(path: string, data: Record<string, unknown>, title: string, slug: string, tags: string[]): string {
  const explicitCategories = [...toStringList(data.category), ...toStringList(data.categories)];

  for (const category of explicitCategories) {
    const matched = matchKnownCategory(category);
    if (matched) {
      return matched;
    }
  }

  const haystack = [path, title, slug, ...tags].join(" ").toLowerCase();
  const matched = knownCategories.find((category) => category.markers.some((marker) => haystack.includes(marker)))?.value;

  return matched ?? fallbackMeta.category;
}

function toCategoryFrontMatterValue(category: string): string {
  return categoryLabels[category] ?? category;
}

function deriveDateValue(meta: PostMeta, frontMatter: Record<string, unknown> | undefined): string {
  if (typeof frontMatter?.date === "string" && frontMatter.date.trim()) {
    return frontMatter.date;
  }

  return `${meta.createdAt || new Date().toISOString().slice(0, 10)} 00:00:00 +0900`;
}

function derivePermalink(meta: PostMeta): string {
  return `/${meta.category}/${meta.slug}/`;
}

function parseFrontMatterBlock(block: string): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  const lines = block.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);

    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    let value = rawValue;

    while (value.trim().startsWith("[") && !value.trim().endsWith("]") && lines[index + 1]) {
      index += 1;
      value = `${value.trim()} ${lines[index].trim()}`;
    }

    if (value.trim() === "") {
      const items: string[] = [];

      while (lines[index + 1]?.trim().startsWith("- ")) {
        index += 1;
        items.push(stripQuotes(lines[index].trim().slice(2)));
      }

      data[key] = items;
      continue;
    }

    data[key] = parseScalar(value);
  }

  return data;
}

function splitFrontMatter(markdown: string): { data: Record<string, unknown>; content: string } {
  const normalized = markdown.replace(/^\uFEFF/, "");

  if (!normalized.startsWith("---")) {
    return {
      data: {},
      content: normalized
    };
  }

  const closeMatch = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);

  if (!closeMatch) {
    return {
      data: {},
      content: normalized
    };
  }

  return {
    data: parseFrontMatterBlock(closeMatch[1]),
    content: normalized.slice(closeMatch[0].length)
  };
}

function normalizeMeta(path: string, data: Record<string, unknown>): PostMeta {
  const pathMeta = deriveMetaFromPath(path);
  const title = String(data.title ?? pathMeta.title);
  const slug = String(data.slug ?? pathMeta.slug);
  const tags = toStringList(data.tags);

  return {
    title,
    slug,
    category: normalizeCategory(path, data, title, slug, tags),
    tags,
    coverImage: String(data.coverImage ?? fallbackMeta.coverImage),
    published: Boolean(data.published ?? fallbackMeta.published),
    createdAt: String(data.createdAt ?? data.date ?? pathMeta.createdAt),
    updatedAt: String(data.updatedAt ?? data.date ?? pathMeta.updatedAt)
  };
}

function quote(value: string): string {
  return JSON.stringify(value);
}

export function parseMarkdownPost(path: string, sha: string | undefined, markdown: string): BlogPost {
  if (typeof markdown !== "string") {
    throw new Error(`${path}: Markdown content is not text.`);
  }

  const parsed = splitFrontMatter(markdown);

  return {
    path,
    sha,
    meta: normalizeMeta(path, parsed.data),
    frontMatter: parsed.data,
    body: parsed.content.trimStart()
  };
}

export function serializeMarkdownPost(post: BlogPost): string {
  const frontMatter = post.frontMatter ?? {};
  const meta = post.meta;
  const layout = typeof frontMatter.layout === "string" && frontMatter.layout.trim() ? frontMatter.layout : "post";
  const date = deriveDateValue(meta, frontMatter);
  const permalink = derivePermalink(meta);
  const categories = [toCategoryFrontMatterValue(meta.category)];
  const tags = meta.tags;

  return `---
layout: ${layout}
title: ${quote(meta.title)}
date: ${date}
categories: ${formatList(categories)}
tags: ${formatList(tags)}
permalink: ${permalink}
---

${post.body.trimStart()}`;
}
