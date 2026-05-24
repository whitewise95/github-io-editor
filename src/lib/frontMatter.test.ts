import { describe, expect, it } from "vitest";
import { parseMarkdownPost, serializeMarkdownPost } from "./frontMatter";

const source = `---
title: "Hello"
slug: "hello"
tags: ["react", "blog"]
coverImage: "/assets/posts/hello/cover.png"
categories: [Java]
published: true
createdAt: "2026-05-24"
updatedAt: "2026-05-24"
---

# Hello

Body text.`;

describe("front matter helpers", () => {
  it("parses Markdown front matter into metadata and body", () => {
    const post = parseMarkdownPost("_posts/2026-05-24-hello.md", "abc123", source);

    expect(post.meta.title).toBe("Hello");
    expect(post.meta.category).toBe("java");
    expect(post.meta.tags).toEqual(["react", "blog"]);
    expect(post.body).toContain("Body text.");
    expect(post.sha).toBe("abc123");
  });

  it("serializes metadata and body back into Markdown", () => {
    const post = parseMarkdownPost("_posts/2026-05-24-hello.md", "abc123", source);
    const markdown = serializeMarkdownPost({ ...post, body: "Updated body" });

    expect(markdown).toContain('title: "Hello"');
    expect(markdown).toContain("categories: [Java]");
    expect(markdown).toContain("tags: [react, blog]");
    expect(markdown).toContain("Updated body");
  });

  it("parses posts without front matter using the file name as fallback metadata", () => {
    const post = parseMarkdownPost("_posts/2026-03-08-java-8-major-changes.md", "sha", "# Java 8\n\nBody");

    expect(post.meta.title).toBe("java 8 major changes");
    expect(post.meta.slug).toBe("java-8-major-changes");
    expect(post.meta.category).toBe("java");
    expect(post.meta.createdAt).toBe("2026-03-08");
    expect(post.body).toContain("# Java 8");
  });

  it("matches category from categories, tags, and post path", () => {
    const post = parseMarkdownPost(
      "_posts/2026-04-13-spring-batch-03-performance.md",
      "sha",
      `---
title: "Performance"
categories:
  - "Spring Batch"
tags: "spring-batch, performance"
---

Body`
    );

    expect(post.meta.category).toBe("spring-batch");
    expect(post.meta.tags).toEqual(["spring-batch", "performance"]);
  });

  it("parses multiline inline tag arrays from existing posts", () => {
    const post = parseMarkdownPost(
      "_posts/2026-04-09-java-25-major-changes.md",
      "sha",
      `---
layout: post
title: "Java 25 주요 변경사항"
date: 2026-04-09 00:00:00 +0900
categories: [Java]
tags: [java, java-25, release-notes, structured-concurrency,
       scoped-values, jfr]
permalink: /java/java-25-major-changes/
---

Body`
    );

    expect(post.meta.category).toBe("java");
    expect(post.meta.tags).toEqual(["java", "java-25", "release-notes", "structured-concurrency", "scoped-values", "jfr"]);

    const markdown = serializeMarkdownPost(post);

    expect(markdown).toContain("layout: post");
    expect(markdown).toContain("date: 2026-04-09 00:00:00 +0900");
    expect(markdown).toContain("categories: [Java]");
    expect(markdown).toContain("tags: [java, java-25, release-notes, structured-concurrency, scoped-values, jfr]");
    expect(markdown).toContain("permalink: /java/java-25-major-changes/");
    expect(markdown).not.toContain("category:");
    expect(markdown).not.toContain("createdAt:");
  });
});
