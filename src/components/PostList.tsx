import { FileText } from "lucide-react";
import type { BlogPost } from "../types";

type Props = {
  posts: BlogPost[];
  selectedPath: string;
  onSelect: (path: string) => void;
};

export function PostList({ posts, selectedPath, onSelect }: Props) {
  return (
    <nav className="postList" aria-label="Posts">
      <div className="sectionHeader">
        <span>Posts</span>
        <strong>{posts.length}</strong>
      </div>
      {posts.length === 0 ? (
        <p className="emptyList">불러온 글이 없습니다.</p>
      ) : (
        posts.map((post) => (
          <button
            className={post.path === selectedPath ? "postItem active" : "postItem"}
            key={post.path}
            type="button"
            onClick={() => onSelect(post.path)}
          >
            <FileText aria-hidden="true" size={18} />
            <span>
              <strong>{post.meta.title || post.path.split("/").pop()?.replace(/\.md$/, "") || "Untitled"}</strong>
              <small>
                {post.meta.published ? "Published" : "Draft"} · {post.meta.updatedAt || post.meta.createdAt || post.path}
              </small>
            </span>
          </button>
        ))
      )}
    </nav>
  );
}
