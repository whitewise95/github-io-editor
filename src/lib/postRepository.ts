import { parseMarkdownPost, serializeMarkdownPost } from "./frontMatter";
import { GitHubClient } from "./githubClient";
import { buildImagePath } from "./paths";
import type { AuthSession, BlogPost } from "../types";

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

function getCommitContent(result: { content?: { path: string; sha: string } }, fallbackPath: string) {
  if (!result.content?.sha) {
    throw new Error("GitHub did not return the saved file SHA.");
  }

  return {
    path: result.content.path || fallbackPath,
    sha: result.content.sha
  };
}

function sortPosts(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((left, right) => {
    const leftDate = left.meta.updatedAt || left.meta.createdAt;
    const rightDate = right.meta.updatedAt || right.meta.createdAt;
    return rightDate.localeCompare(leftDate);
  });
}

export async function loadPostsFromGitHub(session: AuthSession, fetcher?: Fetcher): Promise<BlogPost[]> {
  const client = new GitHubClient(session, fetcher);
  const files = await client.listPosts();
  const posts = await Promise.all(
    files.map(async (file) => {
      const result = await client.readFile(file.path);
      return parseMarkdownPost(result.path, result.sha, result.markdown);
    })
  );

  return sortPosts(posts);
}

export async function savePostToGitHub(session: AuthSession, post: BlogPost, fetcher?: Fetcher): Promise<BlogPost> {
  const client = new GitHubClient(session, fetcher);
  const markdown = serializeMarkdownPost(post.meta, post.body);
  const message = post.sha ? `Update post: ${post.meta.title}` : `Create post: ${post.meta.title}`;
  const result = await client.saveFile(post.path, markdown, message, post.sha);
  const saved = getCommitContent(result, post.path);

  return {
    ...post,
    path: saved.path,
    sha: saved.sha
  };
}

export async function deletePostFromGitHub(session: AuthSession, post: BlogPost, fetcher?: Fetcher): Promise<void> {
  if (!post.sha) {
    return;
  }

  const client = new GitHubClient(session, fetcher);
  await client.deleteFile(post.path, `Delete post: ${post.meta.title}`, post.sha);
}

export async function uploadPostImageToGitHub(
  session: AuthSession,
  slug: string,
  file: File,
  fetcher?: Fetcher
): Promise<string> {
  const publicPath = buildImagePath(slug, file.name);
  const client = new GitHubClient(session, fetcher);
  await client.uploadImage(publicPath.slice(1), file);
  return publicPath;
}
