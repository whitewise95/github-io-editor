import { parseMarkdownPost, serializeMarkdownPost } from "./frontMatter";
import { GitHubClient } from "./githubClient";
import { buildImagePath } from "./paths";
import type { AuthSession, BlogPost, PostLoadResult } from "../types";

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
  const result = await loadPostsWithErrorsFromGitHub(session, fetcher);

  if (result.errors.length > 0) {
    throw new Error(result.errors.join("\n"));
  }

  return result.posts;
}

export async function loadPostsWithErrorsFromGitHub(session: AuthSession, fetcher?: Fetcher): Promise<PostLoadResult> {
  const client = new GitHubClient(session, fetcher);
  const files = await client.listPosts();
  const results = await Promise.all(
    files.map(async (file): Promise<{ post?: BlogPost; error?: string }> => {
      const result = await client.readFile(file.path);
      try {
        return {
          post: parseMarkdownPost(result.path, result.sha, result.markdown)
        };
      } catch (caught) {
        return {
          error: caught instanceof Error ? caught.message : `${file.path}: Markdown parsing failed.`
        };
      }
    })
  );

  return {
    posts: sortPosts(results.flatMap((result) => (result.post ? [result.post] : []))),
    errors: results.flatMap((result) => (result.error ? [result.error] : []))
  };
}

export async function savePostToGitHub(session: AuthSession, post: BlogPost, fetcher?: Fetcher): Promise<BlogPost> {
  const client = new GitHubClient(session, fetcher);
  const markdown = serializeMarkdownPost(post);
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
