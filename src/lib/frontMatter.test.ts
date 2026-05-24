import { describe, expect, it } from "vitest";
import { parseMarkdownPost, serializeMarkdownPost } from "./frontMatter";

const source = `---
title: "Hello"
slug: "hello"
tags: ["react", "blog"]
coverImage: "/assets/posts/hello/cover.png"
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
    expect(post.meta.tags).toEqual(["react", "blog"]);
    expect(post.body).toContain("Body text.");
    expect(post.sha).toBe("abc123");
  });

  it("serializes metadata and body back into Markdown", () => {
    const post = parseMarkdownPost("_posts/2026-05-24-hello.md", "abc123", source);
    const markdown = serializeMarkdownPost(post.meta, "Updated body");

    expect(markdown).toContain('title: "Hello"');
    expect(markdown).toContain("tags:");
    expect(markdown).toContain("Updated body");
  });
});
