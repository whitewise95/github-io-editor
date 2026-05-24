# GitHub-Only Blog Admin Design

Date: 2026-05-24

## Goal

Build a personal blog admin web app that edits Markdown blog posts stored in GitHub. The app should run as a React-only single page app without Supabase, a custom backend server, or Vercel Functions.

## Decisions

- GitHub is the only persistence layer.
- Blog post bodies are stored as Markdown files.
- Post metadata is stored in Markdown front matter.
- Uploaded images are stored in the same GitHub repository.
- The browser calls the GitHub REST API directly.
- A GitHub fine-grained personal access token is entered by the user.
- If the user chooses "remember this device", the token is stored in `localStorage`.
- If the user does not choose that option, the token is stored in `sessionStorage`.
- Supabase DB and Supabase Storage are out of scope for the first version.

## Repository Layout

```txt
_posts/
  2026-05-24-my-post.md

assets/
  posts/
    my-post/
      cover.png
      image-1.png
      image-2.png
```

## Markdown Format

Each post uses YAML front matter for metadata.

```md
---
title: "Post title"
slug: "my-post"
tags: ["react", "blog"]
coverImage: "/assets/posts/my-post/cover.png"
published: true
createdAt: "2026-05-24"
updatedAt: "2026-05-24"
---

Post body...
```

The file name should use the date and slug:

```txt
_posts/YYYY-MM-DD-slug.md
```

The `slug` controls the image folder:

```txt
assets/posts/<slug>/
```

## Main Screens

### Token Screen

The first screen asks for:

- GitHub fine-grained personal access token
- Repository owner
- Repository name
- Branch name, defaulting to `main`
- "Remember this device" option

After saving, the app validates access by calling the GitHub API for the configured repository. If validation fails, the app clears the current token and asks the user to sign in again.

### Post List

The post list reads files from `_posts/` and shows:

- Title
- Slug
- Tags
- Published state
- Updated date

The list is derived from Markdown files and front matter, not from a database.

### Editor

The editor has:

- Front matter form fields
- Markdown editor
- Markdown preview
- Image upload control
- Save button
- Delete button

The preview must sanitize rendered Markdown before inserting HTML into the page.

### Image Upload

When an image is uploaded:

1. The app reads the selected image file in the browser.
2. The app uploads it to `assets/posts/<slug>/<filename>` through the GitHub API.
3. The app inserts the Markdown image path into the editor.

Example:

```md
![Description](/assets/posts/my-post/image-1.png)
```

## GitHub API Behavior

The app uses GitHub Contents API operations:

- List `_posts/`
- Read a Markdown file
- Create a Markdown file
- Update a Markdown file
- Delete a Markdown file
- Upload image files under `assets/posts/<slug>/`

When updating or deleting an existing file, the app must include the current file SHA from GitHub.

Each save creates a commit. Commit messages should be predictable:

```txt
Create post: <title>
Update post: <title>
Delete post: <title>
Upload image: <filename>
```

## Token Security

The app is intended for personal use on trusted devices.

Required token constraints:

- Use a GitHub fine-grained token.
- Grant access to only the target repository.
- Grant only the minimum repository permissions needed for content read/write.
- Avoid classic personal access tokens.
- Prefer an expiration date.

App-level precautions:

- Do not load analytics, ads, or untrusted third-party scripts.
- Sanitize Markdown preview output.
- Provide a visible logout/delete-token action.
- Clear stored credentials when repository validation fails.

Known limitation: if the app has an XSS vulnerability, malicious JavaScript running in the same origin could read the stored token. This is acceptable for the first personal-use version, but preview sanitization is required.

## Error Handling

The app should show clear messages for:

- Invalid token
- Missing repository permission
- Missing `_posts/` folder
- GitHub API rate limit
- Save conflict caused by changed file SHA
- Failed image upload
- Invalid front matter

For save conflicts, the app should ask the user to reload the latest file before saving again.

## Testing Strategy

Unit tests should cover:

- Front matter parsing and serialization
- Markdown file path generation
- Image path generation
- GitHub API wrapper request construction
- Token storage behavior

Integration-style tests should cover:

- Loading post list from mocked GitHub responses
- Opening a post and rendering editor state
- Saving an updated Markdown file
- Uploading an image and inserting Markdown syntax

Manual verification should include:

- First login with a valid token
- Invalid token failure
- Create post
- Edit post
- Upload image
- Delete post
- Reload app and confirm remembered token behavior

## Out Of Scope

- Supabase DB
- Supabase Storage
- Server-side API layer
- Multi-user permissions
- Public blog rendering
- Comments, likes, view counts, or dynamic search indexing
- Collaborative editing

## Implementation Defaults

The first implementation should use:

- Vite with React and TypeScript for the app framework.
- `@uiw/react-md-editor` for Markdown editing.
- `react-markdown`, `remark-gfm`, and `rehype-sanitize` for preview rendering.
- `gray-matter` for YAML front matter parsing and serialization.
- Vitest and React Testing Library for automated tests.

These defaults keep the app small while still covering editing, preview, front matter parsing, and test coverage.
