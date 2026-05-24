import { Eye, ImagePlus, Save, Trash2 } from "lucide-react";
import ToastEditor from "@toast-ui/editor";
import type { ChangeEvent } from "react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import type { BlogPost } from "../types";

const categories = [
  { label: "Java", value: "java" },
  { label: "Spring Batch", value: "spring-batch" },
  { label: "Spring AI", value: "spring-ai" },
  { label: "Spring", value: "spring" },
  { label: "Company Life", value: "company-life" },
  { label: "Etc", value: "etc" }
];

type Props = {
  post: BlogPost;
  isBusy: boolean;
  onChange: (post: BlogPost) => void;
  onSave: (post: BlogPost) => void | Promise<void>;
  onDelete: (post: BlogPost) => void | Promise<void>;
  onImageUpload: (post: BlogPost, file: File) => Promise<string>;
};

export function EditorPanel({ post, isBusy, onChange, onSave, onDelete, onImageUpload }: Props) {
  const editorRootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<ToastEditor | null>(null);
  const latestPostRef = useRef(post);
  const [imageError, setImageError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    latestPostRef.current = post;
  }, [post]);

  useEffect(() => {
    const root = editorRootRef.current;
    if (!root) {
      return;
    }

    editorRef.current?.destroy();
    root.innerHTML = "";

    const editor = new ToastEditor({
      el: root,
      initialValue: post.body,
      initialEditType: "wysiwyg",
      previewStyle: "vertical",
      height: "720px",
      usageStatistics: false,
      hideModeSwitch: false,
      toolbarItems: [
        ["heading", "bold", "italic", "strike"],
        ["hr", "quote"],
        ["ul", "ol", "task"],
        ["table", "link"],
        ["code", "codeblock"]
      ],
      events: {
        change: () => {
          const markdown = editor.getMarkdown();
          onChange({ ...latestPostRef.current, body: markdown });
        }
      }
    });

    editorRef.current = editor;

    return () => {
      editor.destroy();
      if (editorRef.current === editor) {
        editorRef.current = null;
      }
    };
  }, [post.path]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) {
      return;
    }

    if (editor.getMarkdown() !== post.body) {
      editor.setMarkdown(post.body, false);
    }
  }, [post.path, post.body]);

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

  function getPostWithLatestBody(): BlogPost {
    const markdown = editorRef.current?.getMarkdown() ?? post.body;
    return {
      ...post,
      body: markdown
    };
  }

  function handleTagsChange(value: string) {
    updateMeta(
      "tags",
      value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    );
  }

  function removeTag(tagToRemove: string) {
    updateMeta(
      "tags",
      post.meta.tags.filter((tag) => tag !== tagToRemove)
    );
  }

  return (
    <article className="editorPanel">
      <div className="metaPanel">
        <label className="fieldTitle">
          제목
          <input value={post.meta.title} onChange={(event) => updateMeta("title", event.target.value)} />
        </label>
        <label className="fieldSlug">
          Slug
          <input value={post.meta.slug} onChange={(event) => updateMeta("slug", event.target.value)} />
        </label>
        <label className="fieldCategory">
          카테고리
          <select value={post.meta.category} onChange={(event) => updateMeta("category", event.target.value)}>
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="fieldTags">
          태그
          <input value={post.meta.tags.join(", ")} onChange={(event) => handleTagsChange(event.target.value)} />
          <span className="tagChips" aria-label="분리된 태그">
            {post.meta.tags.map((tag) => (
              <button key={tag} className="tagChip" type="button" onClick={() => removeTag(tag)} title={`${tag} 태그 제거`}>
                {tag}
              </button>
            ))}
          </span>
        </label>
        <label className="fieldCover">
          Cover image
          <input value={post.meta.coverImage} onChange={(event) => updateMeta("coverImage", event.target.value)} />
        </label>
        <label className="checkboxRow fieldPublish">
          <input
            type="checkbox"
            checked={post.meta.published}
            onChange={(event) => updateMeta("published", event.target.checked)}
          />
          공개
        </label>
      </div>

      <div className="editorActions">
        <button className="ghostButton" type="button" onClick={() => setShowPreview((current) => !current)}>
          <Eye aria-hidden="true" size={16} />
          {showPreview ? "미리보기 닫기" : "미리보기"}
        </button>
        <label className="fileButton">
          <ImagePlus aria-hidden="true" size={16} />
          이미지
          <input type="file" accept="image/*" onChange={handleImageSelected} disabled={isBusy} />
        </label>
        <button className="ghostButton danger" type="button" onClick={() => onDelete(getPostWithLatestBody())} disabled={isBusy}>
          <Trash2 aria-hidden="true" size={16} />
          삭제
        </button>
        <button className="primaryButton" type="button" onClick={() => onSave(getPostWithLatestBody())} disabled={isBusy}>
          <Save aria-hidden="true" size={16} />
          저장
        </button>
      </div>
      {imageError ? <p className="inlineError">{imageError}</p> : null}

      <div className={showPreview ? "markdownGrid withPreview" : "markdownGrid"}>
        <section className="markdownEditor">
          <div ref={editorRootRef} />
        </section>
        {showPreview ? (
          <section className="previewPanel">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
              {post.body}
            </ReactMarkdown>
          </section>
        ) : null}
      </div>
    </article>
  );
}
