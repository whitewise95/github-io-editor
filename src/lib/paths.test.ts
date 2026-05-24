import { describe, expect, it } from "vitest";
import { buildImageFolder, buildImagePath, buildPostPath, slugify } from "./paths";

describe("path helpers", () => {
  it("builds a dated post path from date and slug", () => {
    expect(buildPostPath("2026-05-24", "hello-world")).toBe("_posts/2026-05-24-hello-world.md");
  });

  it("builds image folder and public image paths from slug and file name", () => {
    expect(buildImageFolder("hello-world")).toBe("assets/posts/hello-world");
    expect(buildImagePath("hello-world", "cover image.png")).toBe("/assets/posts/hello-world/cover-image.png");
  });

  it("slugifies mixed text into lowercase hyphenated text", () => {
    expect(slugify(" Hello, React Blog! ")).toBe("hello-react-blog");
  });
});
