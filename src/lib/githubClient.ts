import type { AuthSession, GitHubFile } from "../types";

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

type GitHubContentResponse = {
  content?: string;
  encoding?: string;
  sha?: string;
  path?: string;
};

type GitHubCommitResponse = {
  content?: {
    path: string;
    sha: string;
  };
};

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function decodeBase64(value: string): string {
  const binary = atob(value.replace(/\n/g, ""));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export class GitHubClient {
  private readonly baseUrl: string;

  constructor(
    private readonly session: AuthSession,
    private readonly fetcher: Fetcher = (input, init) => globalThis.fetch(input, init)
  ) {
    this.baseUrl = `https://api.github.com/repos/${session.owner}/${session.repo}`;
  }

  async validateRepository(): Promise<void> {
    await this.request(`${this.baseUrl}`);
  }

  async listPosts(): Promise<GitHubFile[]> {
    const files = await this.request<GitHubFile[]>(`${this.baseUrl}/contents/_posts?ref=${this.session.branch}`);
    debugger
    return files.filter((file) => file.type === "file" && file.name.endsWith(".md"));
  }

  async readFile(path: string): Promise<{ markdown: string; sha: string; path: string }> {
    const data = await this.request<GitHubContentResponse>(
      `${this.baseUrl}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}?ref=${this.session.branch}`
    );

    if (!data.content || !data.sha || !data.path) {
      throw new Error("GitHub returned an invalid file response.");
    }

    return {
      markdown: decodeBase64(data.content),
      sha: data.sha,
      path: data.path
    };
  }

  async saveFile(path: string, content: string, message: string, sha?: string): Promise<GitHubCommitResponse> {
    return this.request<GitHubCommitResponse>(
      `${this.baseUrl}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}`,
      {
        method: "PUT",
        body: JSON.stringify({
          message,
          content: encodeBase64(content),
          branch: this.session.branch,
          ...(sha ? { sha } : {})
        })
      }
    );
  }

  async deleteFile(path: string, message: string, sha: string): Promise<void> {
    await this.request(`${this.baseUrl}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}`, {
      method: "DELETE",
      body: JSON.stringify({
        message,
        sha,
        branch: this.session.branch
      })
    });
  }

  async uploadImage(path: string, file: File): Promise<GitHubCommitResponse> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });

    return this.request<GitHubCommitResponse>(
      `${this.baseUrl}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}`,
      {
        method: "PUT",
        body: JSON.stringify({
          message: `Upload image: ${file.name}`,
          content: btoa(binary),
          branch: this.session.branch
        })
      }
    );
  }

  private async request<T>(url: string, init: RequestInit = {}): Promise<T> {
    const response = await this.fetcher(url, {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${this.session.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...init.headers
      }
    });

    if (!response.ok) {
      let message = `GitHub request failed with status ${response.status}.`;
      try {
        const error = (await response.json()) as { message?: string };
        message = error.message ?? message;
      } catch {
        // Keep the status-based message when GitHub does not return JSON.
      }
      throw new Error(message);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }
}
