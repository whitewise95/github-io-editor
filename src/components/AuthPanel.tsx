import { LogIn, LogOut, ShieldCheck } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import type { AuthSession } from "../types";

type Props = {
  session: AuthSession | null;
  onSignIn: (session: AuthSession) => Promise<void>;
  onSignOut: () => void;
};

export function AuthPanel({ session, onSignIn, onSignOut }: Props) {
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState(session?.owner ?? "whitewise95");
  const [repo, setRepo] = useState(session?.repo ?? "github-io-editor");
  const [branch, setBranch] = useState(session?.branch ?? "master");
  const [remember, setRemember] = useState(session?.remember ?? true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await onSignIn({ token, owner, repo, branch, remember });
      setToken("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "GitHub 연결에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (session) {
    return (
      <div className="authStatus">
        <div>
          <ShieldCheck aria-hidden="true" size={18} />
          <span>GitHub 연결됨</span>
        </div>
        <small>
          {session.owner}/{session.repo} · {session.branch}
        </small>
        <button className="ghostButton" type="button" onClick={onSignOut}>
          <LogOut aria-hidden="true" size={16} />
          토큰 삭제
        </button>
      </div>
    );
  }

  return (
    <form className="authForm" onSubmit={handleSubmit}>
      <label>
        GitHub Token
        <input
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="github_pat_..."
          required
        />
      </label>
      <label>
        Owner
        <input value={owner} onChange={(event) => setOwner(event.target.value)} required />
      </label>
      <label>
        Repository
        <input value={repo} onChange={(event) => setRepo(event.target.value)} required />
      </label>
      <label>
        Branch
        <input value={branch} onChange={(event) => setBranch(event.target.value)} required />
      </label>
      <label className="checkboxRow">
        <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        이 기기에 저장
      </label>
      {error ? <p className="errorText">{error}</p> : null}
      <button className="primaryButton" type="submit" disabled={isSubmitting}>
        <LogIn aria-hidden="true" size={16} />
        {isSubmitting ? "확인 중" : "연결"}
      </button>
    </form>
  );
}
