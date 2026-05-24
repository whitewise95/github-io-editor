import { beforeEach, describe, expect, it } from "vitest";
import { clearSession, loadSession, saveSession } from "./tokenStorage";
import type { AuthSession } from "../types";

const session: AuthSession = {
  token: "github_pat_test",
  owner: "whitewise95",
  repo: "github-io-editor",
  branch: "master",
  remember: true
};

describe("token storage", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("stores remembered sessions in localStorage", () => {
    saveSession(session);

    expect(loadSession()).toEqual(session);
    expect(sessionStorage.length).toBe(0);
  });

  it("stores temporary sessions in sessionStorage", () => {
    saveSession({ ...session, remember: false });

    expect(loadSession()).toEqual({ ...session, remember: false });
    expect(localStorage.length).toBe(0);
  });

  it("clears both storage locations", () => {
    saveSession(session);
    clearSession();

    expect(loadSession()).toBeNull();
  });
});
