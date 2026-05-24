# GitHub-Only Blog Admin Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first usable React skeleton for a GitHub-only Markdown blog admin.

**Architecture:** The app is a Vite React SPA that stores a GitHub token in browser storage, calls GitHub directly through a small API wrapper, parses Markdown front matter locally, and provides a three-panel admin shell: auth, post list, and editor. The first skeleton uses mocked local state for editor interactions while the GitHub API wrapper and path/front matter utilities are tested independently.

**Tech Stack:** Vite, React, TypeScript, Vitest, React Testing Library, gray-matter, @uiw/react-md-editor, react-markdown, remark-gfm, rehype-sanitize.

---

## File Structure

- `package.json`: scripts and dependencies.
- `index.html`: Vite entry HTML.
- `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`: TypeScript and Vite config.
- `src/main.tsx`: React entry point.
- `src/App.tsx`: top-level admin shell state.
- `src/styles.css`: app layout and component styling.
- `src/types.ts`: shared post, repository, and token types.
- `src/lib/paths.ts`: Markdown and image path helpers.
- `src/lib/frontMatter.ts`: front matter parsing and serialization helpers.
- `src/lib/tokenStorage.ts`: localStorage/sessionStorage token persistence.
- `src/lib/githubClient.ts`: GitHub Contents API wrapper.
- `src/components/AuthPanel.tsx`: token and repo configuration form.
- `src/components/PostList.tsx`: post list sidebar.
- `src/components/EditorPanel.tsx`: metadata fields, Markdown editor, preview, and image upload control.
- `src/lib/*.test.ts`: focused unit tests for non-UI behavior.

## Tasks

### Task 1: Project Foundation

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/setupTests.ts`

- [ ] Create Vite React TypeScript config with scripts: `dev`, `build`, `preview`, `test`.
- [ ] Add dependencies from the approved design.
- [ ] Configure Vitest with jsdom and React plugin.
- [ ] Verify package manager availability. If no package manager exists, document the blocker and continue with source scaffolding.

### Task 2: Tested Core Utilities

**Files:**
- Create: `src/types.ts`
- Create: `src/lib/paths.test.ts`
- Create: `src/lib/paths.ts`
- Create: `src/lib/frontMatter.test.ts`
- Create: `src/lib/frontMatter.ts`
- Create: `src/lib/tokenStorage.test.ts`
- Create: `src/lib/tokenStorage.ts`

- [ ] Write failing tests for post file path generation and image path generation.
- [ ] Implement `buildPostPath`, `buildImageFolder`, `buildImagePath`, and `slugify`.
- [ ] Write failing tests for front matter parsing and serialization.
- [ ] Implement `parseMarkdownPost` and `serializeMarkdownPost`.
- [ ] Write failing tests for token persistence in localStorage and sessionStorage.
- [ ] Implement `saveSession`, `loadSession`, and `clearSession`.

### Task 3: GitHub API Wrapper

**Files:**
- Create: `src/lib/githubClient.test.ts`
- Create: `src/lib/githubClient.ts`

- [ ] Write failing tests that assert GitHub request URLs, methods, auth headers, commit messages, and SHA handling.
- [ ] Implement list, read, create/update/delete Markdown file, and upload image methods.
- [ ] Surface GitHub API errors as readable messages.

### Task 4: React Admin Shell

**Files:**
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/components/AuthPanel.tsx`
- Create: `src/components/PostList.tsx`
- Create: `src/components/EditorPanel.tsx`
- Create: `src/styles.css`

- [ ] Build the auth panel with token, owner, repo, branch, and remember-device fields.
- [ ] Build the post list shell with create/select states.
- [ ] Build the editor shell with front matter fields, Markdown editor, sanitized preview, image upload button, save, and delete actions.
- [ ] Wire initial local demo post state so the skeleton is visible before GitHub integration is fully exercised.

### Task 5: Verification

**Files:**
- Modify as needed based on test/build output.

- [ ] Run available tests.
- [ ] Run type/build verification if dependencies are installed.
- [ ] If `npm` or another package manager is unavailable, report that blocker explicitly.
- [ ] Start the dev server only if dependencies are installed.
