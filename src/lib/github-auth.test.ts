import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  getGithubToken,
  shouldAttachGithubToken,
  shouldRetryWithGithubToken,
} from "@/lib/github-auth";

describe("getGithubToken", () => {
  it("prefers the server-only token when both variables are configured", () => {
    assert.equal(
      getGithubToken({
        GITHUB_TOKEN: "server-token",
        NEXT_PUBLIC_GITHUB_TOKEN: "legacy-token",
      }),
      "server-token",
    );
  });

  it("keeps the existing public token variable as a fallback", () => {
    assert.equal(
      getGithubToken({
        NEXT_PUBLIC_GITHUB_TOKEN: "legacy-token",
      }),
      "legacy-token",
    );
  });

  it("sends credentials to the GitHub API but not the raw-content host", () => {
    assert.equal(
      shouldAttachGithubToken("https://api.github.com/repos/owner/repo"),
      true,
    );
    assert.equal(
      shouldAttachGithubToken(
        "https://raw.githubusercontent.com/owner/repo/master/README.md",
      ),
      false,
    );
  });

  it("retries raw-content requests with a token after an authorization or not-found response", () => {
    assert.equal(shouldRetryWithGithubToken(401, "server-token"), true);
    assert.equal(shouldRetryWithGithubToken(404, "server-token"), true);
    assert.equal(shouldRetryWithGithubToken(404, undefined), false);
    assert.equal(shouldRetryWithGithubToken(500, "server-token"), false);
  });
});
