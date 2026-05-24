import { describe, expect, it, vi } from "vitest";
import { loadPostsFromGitHub, savePostToGitHub, uploadPostImageToGitHub } from "./postRepository";
import type { AuthSession, BlogPost } from "../types";

const session: AuthSession = {
  token: "github_pat_test",
  owner: "whitewise95",
  repo: "github-io-editor",
  branch: "master",
  remember: true
};

const markdown = `---
title: "Loaded"
slug: "loaded"
category: "java"
tags: ["github"]
coverImage: ""
published: false
createdAt: "2026-05-24"
updatedAt: "2026-05-24"
---

Loaded body.`;

describe("post repository", () => {
  it("loads Markdown files from GitHub and parses front matter", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ name: "2026-05-24-loaded.md", path: "_posts/2026-05-24-loaded.md", sha: "sha1", type: "file" }]
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: btoa(markdown),
          sha: "sha1",
          path: "_posts/2026-05-24-loaded.md"
        })
      });

    const posts = await loadPostsFromGitHub(session, fetcher);

    expect(posts).toHaveLength(1);
    expect(posts[0].meta.title).toBe("Loaded");
    expect(posts[0].body).toBe("Loaded body.");
  });

  it("saves a post using front matter and returns the updated sha", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: { path: "_posts/2026-05-24-loaded.md", sha: "newsha" } })
    });
    const post: BlogPost = {
      path: "_posts/2026-05-24-loaded.md",
      sha: "oldsha",
      meta: {
        title: "Loaded",
        slug: "loaded",
        category: "java",
        tags: ["github"],
        coverImage: "",
        published: false,
        createdAt: "2026-05-24",
        updatedAt: "2026-05-24"
      },
      body: "Updated body."
    };

    const saved = await savePostToGitHub(session, post, fetcher);

    expect(saved.sha).toBe("newsha");
    expect(saved.body).toBe("Updated body.");
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.github.com/repos/whitewise95/github-io-editor/contents/_posts/2026-05-24-loaded.md",
      expect.objectContaining({ method: "PUT" })
    );
  });

  it("uploads an image and returns the public Markdown image path", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ content: { sha: "imgsha" } }) });
    const file = new File(["image"], "Cover Image.png", { type: "image/png" });

    const path = await uploadPostImageToGitHub(session, "loaded", file, fetcher);

    expect(path).toBe("/assets/posts/loaded/cover-image.png");
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.github.com/repos/whitewise95/github-io-editor/contents/assets/posts/loaded/cover-image.png",
      expect.objectContaining({ method: "PUT" })
    );
  });
});
