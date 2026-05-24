export type RepositoryConfig = {
  owner: string;
  repo: string;
  branch: string;
};

export type AuthSession = RepositoryConfig & {
  token: string;
  remember: boolean;
};

export type PostMeta = {
  title: string;
  slug: string;
  category: string;
  tags: string[];
  coverImage: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BlogPost = {
  path: string;
  sha?: string;
  meta: PostMeta;
  frontMatter?: Record<string, unknown>;
  body: string;
};

export type PostLoadResult = {
  posts: BlogPost[];
  errors: string[];
};

export type GitHubFile = {
  name: string;
  path: string;
  sha: string;
  type: "file" | "dir";
  download_url: string | null;
};
