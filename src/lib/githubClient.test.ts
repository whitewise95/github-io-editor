import { describe, expect, it, vi } from "vitest";
import { GitHubClient } from "./githubClient";

const config = {
  token: "github_pat_test",
  owner: "whitewise95",
  repo: "github-io-editor",
  branch: "master",
  remember: false
};

describe("GitHubClient", () => {
  it("lists posts from the configured branch", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ name: "post.md", path: "_posts/post.md", sha: "sha", type: "file" }]
    });
    const client = new GitHubClient(config, fetcher);

    await client.listPosts();

    expect(fetcher).toHaveBeenCalledWith(
      "https://api.github.com/repos/whitewise95/github-io-editor/contents/_posts?ref=master",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer github_pat_test" })
      })
    );
  });

  it("updates files with sha and predictable commit message", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ content: { sha: "newsha" } }) });
    const client = new GitHubClient(config, fetcher);

    await client.saveFile("_posts/post.md", "Hello", "Update post: Hello", "oldsha");

    const [, init] = fetcher.mock.calls[0];
    expect(init.method).toBe("PUT");
    expect(JSON.parse(init.body)).toMatchObject({
      message: "Update post: Hello",
      branch: "master",
      sha: "oldsha"
    });
  });
});
