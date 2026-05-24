import { ImagePlus, Save, Trash2 } from "lucide-react";
import MDEditor from "@uiw/react-md-editor";
import type { ChangeEvent } from "react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import type { BlogPost } from "../types";

type Props = {
  post: BlogPost;
  isBusy: boolean;
  onChange: (post: BlogPost) => void;
  onSave: (post: BlogPost) => void | Promise<void>;
  onDelete: (post: BlogPost) => void | Promise<void>;
  onImageUpload: (post: BlogPost, file: File) => Promise<string>;
};

export function EditorPanel({ post, isBusy, onChange, onSave, onDelete, onImageUpload }: Props) {
  const [imageError, setImageError] = useState("");

  function updateMeta<K extends keyof BlogPost["meta"]>(key: K, value: BlogPost["meta"][K]) {
    onChange({
      ...post,
      meta: {
        ...post.meta,
        [key]: value
      }
    });
  }

  async function handleImageSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setImageError("");
    try {
      const imagePath = await onImageUpload(post, file);
      onChange({
        ...post,
        body: `${post.body.trimEnd()}\n\n![${file.name}](${imagePath})\n`
      });
    } catch (caught) {
      setImageError(caught instanceof Error ? caught.message : "이미지 업로드에 실패했습니다.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <article className="editorPanel">
      <div className="metaPanel">
        <label>
          제목
          <input value={post.meta.title} onChange={(event) => updateMeta("title", event.target.value)} />
        </label>
        <label>
          Slug
          <input value={post.meta.slug} onChange={(event) => updateMeta("slug", event.target.value)} />
        </label>
        <label>
          태그
          <input
            value={post.meta.tags.join(", ")}
            onChange={(event) =>
              updateMeta(
                "tags",
                event.target.value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean)
              )
            }
          />
        </label>
        <label>
          Cover image
          <input value={post.meta.coverImage} onChange={(event) => updateMeta("coverImage", event.target.value)} />
        </label>
        <label className="checkboxRow">
          <input
            type="checkbox"
            checked={post.meta.published}
            onChange={(event) => updateMeta("published", event.target.checked)}
          />
          공개
        </label>
      </div>

      <div className="editorActions">
        <label className="fileButton">
          <ImagePlus aria-hidden="true" size={16} />
          이미지
          <input type="file" accept="image/*" onChange={handleImageSelected} disabled={isBusy} />
        </label>
        <button className="ghostButton danger" type="button" onClick={() => onDelete(post)} disabled={isBusy}>
          <Trash2 aria-hidden="true" size={16} />
          삭제
        </button>
        <button className="primaryButton" type="button" onClick={() => onSave(post)} disabled={isBusy}>
          <Save aria-hidden="true" size={16} />
          저장
        </button>
      </div>
      {imageError ? <p className="inlineError">{imageError}</p> : null}

      <div className="markdownGrid">
        <section className="markdownEditor" data-color-mode="light">
          <MDEditor value={post.body} onChange={(value) => onChange({ ...post, body: value ?? "" })} preview="edit" />
        </section>
        <section className="previewPanel">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
            {post.body}
          </ReactMarkdown>
        </section>
      </div>
    </article>
  );
}
