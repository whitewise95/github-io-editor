import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthPanel } from "./components/AuthPanel";
import { EditorPanel } from "./components/EditorPanel";
import { PostList } from "./components/PostList";
import { GitHubClient } from "./lib/githubClient";
import {
  deletePostFromGitHub,
  loadPostsWithErrorsFromGitHub,
  savePostToGitHub,
  uploadPostImageToGitHub
} from "./lib/postRepository";
import { buildImagePath, buildPostPath, slugify } from "./lib/paths";
import { clearSession, loadSession, saveSession } from "./lib/tokenStorage";
import type { AuthSession, BlogPost, PostMeta } from "./types";

const today = new Date().toISOString().slice(0, 10);

function createDraftPost(): BlogPost {
  const meta: PostMeta = {
    title: "새 글",
    slug: "new-post",
    category: "etc",
    tags: ["blog"],
    coverImage: "",
    published: false,
    createdAt: today,
    updatedAt: today
  };

  return {
    path: buildPostPath(meta.createdAt, meta.slug),
    meta,
    body: "여기에 Markdown으로 글을 작성하세요.\n\n## 소제목\n\n본문을 입력하면 오른쪽에서 미리볼 수 있습니다."
  };
}

const demoPost: BlogPost = {
  path: "_posts/2026-05-24-github-only-blog-admin.md",
  sha: "demo",
  meta: {
    title: "GitHub-only 블로그 관리자",
    slug: "github-only-blog-admin",
    category: "etc",
    tags: ["react", "github", "markdown"],
    coverImage: "/assets/posts/github-only-blog-admin/cover.png",
    published: false,
    createdAt: "2026-05-24",
    updatedAt: "2026-05-24"
  },
  body: "React 관리자에서 Markdown을 편집하고 GitHub에 저장하는 첫 번째 초안입니다.\n\n- Supabase 없음\n- Markdown front matter 사용\n- 이미지는 GitHub repo에 저장"
};

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => loadSession());
  const [posts, setPosts] = useState<BlogPost[]>([demoPost]);
  const [selectedPath, setSelectedPath] = useState(demoPost.path);
  const [notice, setNotice] = useState("데모 글로 화면을 먼저 확인할 수 있습니다.");
  const [isBusy, setIsBusy] = useState(false);

  const selectedPost = useMemo(
    () => posts.find((post) => post.path === selectedPath) ?? posts[0],
    [posts, selectedPath]
  );

  const loadRepositoryPosts = useCallback(async (activeSession: AuthSession, successPrefix: string) => {
    setIsBusy(true);
    try {
      const { posts: loadedPosts, errors } = await loadPostsWithErrorsFromGitHub(activeSession);
      setPosts(loadedPosts);
      setSelectedPath((currentPath) => {
        if (loadedPosts.some((post) => post.path === currentPath)) {
          return currentPath;
        }

        return loadedPosts[0]?.path ?? "";
      });
      setNotice(
        errors.length > 0
          ? `글 ${loadedPosts.length}개를 불러왔고, ${errors.length}개 파일은 파싱하지 못했습니다. 콘솔을 확인하세요.`
          : loadedPosts.length > 0
          ? `${successPrefix} 글 ${loadedPosts.length}개를 불러왔습니다.`
          : "_posts 폴더에 Markdown 글이 없습니다. 새 글을 만들어 저장할 수 있습니다."
      );
      if (errors.length > 0) {
        console.warn("Markdown parse errors", errors);
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "GitHub 글 목록을 불러오지 못했습니다.";
      setNotice(message === "Not Found" ? "_posts 폴더를 찾지 못했습니다. 새 글을 저장하면 폴더가 만들어집니다." : message);
      setPosts([]);
      setSelectedPath("");
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!session) {
      return;
    }

    void loadRepositoryPosts(session, "저장된 세션으로");
  }, [loadRepositoryPosts, session]);

  async function handleSignIn(nextSession: AuthSession) {
    setIsBusy(true);
    const client = new GitHubClient(nextSession);
    try {
      await client.validateRepository();
      saveSession(nextSession);
      setSession(nextSession);
      setNotice(`${nextSession.owner}/${nextSession.repo} 저장소에 연결했습니다. 글 목록을 불러오는 중입니다.`);
    } catch (caught) {
      clearSession();
      setSession(null);
      throw caught;
    } finally {
      setIsBusy(false);
    }
  }

  function handleSignOut() {
    clearSession();
    setSession(null);
    setNotice("저장된 GitHub 토큰을 삭제했습니다.");
  }

  function handleCreatePost() {
    const draft = createDraftPost();
    setPosts((current) => [draft, ...current]);
    setSelectedPath(draft.path);
    setNotice("새 Markdown 초안을 만들었습니다.");
  }

  function handleChangePost(nextPost: BlogPost) {
    const nextSlug = slugify(nextPost.meta.slug || nextPost.meta.title);
    const nextPath = buildPostPath(nextPost.meta.createdAt || today, nextSlug || "new-post");
    const postWithPath = {
      ...nextPost,
      path: nextPost.sha ? nextPost.path : nextPath,
      meta: {
        ...nextPost.meta,
        slug: nextSlug || nextPost.meta.slug,
        updatedAt: today
      }
    };

    setPosts((current) => current.map((post) => (post.path === selectedPath ? postWithPath : post)));
    setSelectedPath(postWithPath.path);
  }

  async function handleDeletePost(post: BlogPost) {
    if (!window.confirm(`"${post.meta.title}" 글을 삭제할까요?`)) {
      return;
    }

    setIsBusy(true);
    try {
      if (session && post.sha) {
        await deletePostFromGitHub(session, post);
      }

      setPosts((current) => {
        const nextPosts = current.filter((item) => item.path !== post.path);
        setSelectedPath(nextPosts[0]?.path ?? "");
        return nextPosts;
      });
      setNotice(post.sha ? "GitHub에서 글을 삭제했습니다." : "저장되지 않은 초안을 삭제했습니다.");
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "글 삭제에 실패했습니다.");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSavePost(post: BlogPost) {
    if (!session) {
      setNotice("GitHub에 저장하려면 먼저 토큰으로 연결하세요.");
      return;
    }

    setIsBusy(true);
    try {
      const savedPost = await savePostToGitHub(session, post);
      setPosts((current) => current.map((item) => (item.path === post.path ? savedPost : item)));
      setSelectedPath(savedPost.path);
      setNotice(`GitHub에 저장했습니다: ${savedPost.path}`);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "글 저장에 실패했습니다.");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleImageUpload(post: BlogPost, file: File): Promise<string> {
    const imagePath = buildImagePath(post.meta.slug, file.name);

    if (!session) {
      setNotice("GitHub에 이미지를 업로드하려면 먼저 토큰으로 연결하세요. 경로만 본문에 삽입했습니다.");
      return imagePath;
    }

    setIsBusy(true);
    try {
      const uploadedPath = await uploadPostImageToGitHub(session, post.meta.slug, file);
      setNotice(`이미지를 업로드했습니다: ${uploadedPath}`);
      return uploadedPath;
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "이미지 업로드에 실패했습니다.");
      throw caught;
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main className="appShell">
      <header className="appTopbar">
        <div className="brandStrip">
          <p className="eyebrow">GitHub Blog Admin</p>
          <h1>Markdown 저장소 관리자</h1>
        </div>
        <AuthPanel session={session} onSignIn={handleSignIn} onSignOut={handleSignOut} />
      </header>

      <div className="mainLayout">
        <PostList posts={posts} selectedPath={selectedPath} onSelect={setSelectedPath} />
        <section className="workspace">
        <div className="toolbar">
          <div>
            <strong>{session ? `${session.owner}/${session.repo}` : "연결 전"}</strong>
            <span>{isBusy ? "처리 중입니다..." : notice}</span>
          </div>
          <button className="primaryButton" type="button" onClick={handleCreatePost} disabled={isBusy}>
            새 글
          </button>
        </div>

          {selectedPost ? (
            <EditorPanel
              post={selectedPost}
              isBusy={isBusy}
              onChange={handleChangePost}
              onSave={handleSavePost}
              onDelete={handleDeletePost}
              onImageUpload={handleImageUpload}
            />
          ) : (
            <div className="emptyState">
              <strong>표시할 글이 없습니다.</strong>
              <span>GitHub 연결 상태와 브랜치, _posts 폴더를 확인하거나 새 글을 만들어 저장하세요.</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
