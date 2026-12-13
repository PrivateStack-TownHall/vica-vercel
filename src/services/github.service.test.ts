import assert from "node:assert/strict";
import { AxiosError } from "axios";
import { describe, it } from "node:test";

import { axiosUnauthenticated } from "@/lib/axios";
import GithubService from "@/services/github.service";

function restoreEnvironment(name: string, value: string | undefined) {
  if (value === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = value;
  }
}

describe("GithubService markdown requests", () => {
  it("does not send an invalid configured token to public raw content", async () => {
    const previousGithubToken = process.env.GITHUB_TOKEN;
    const previousPublicToken = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    const previousAdapter = axiosUnauthenticated.defaults.adapter;
    const authorizationHeaders: unknown[] = [];

    process.env.GITHUB_TOKEN = "placeholder-token";
    delete process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    axiosUnauthenticated.defaults.adapter = async (config) => {
      authorizationHeaders.push(config.headers.get("Authorization"));
      return {
        data: "# Public lesson",
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };

    try {
      const markdown = await GithubService.getMarkdown(
        "test-content/public-lesson",
      );

      assert.equal(markdown, "# Public lesson");
      assert.deepEqual(authorizationHeaders, [undefined]);
    } finally {
      axiosUnauthenticated.defaults.adapter = previousAdapter;
      restoreEnvironment("GITHUB_TOKEN", previousGithubToken);
      restoreEnvironment("NEXT_PUBLIC_GITHUB_TOKEN", previousPublicToken);
    }
  });

  it("retries a private raw-content request with the configured server token", async () => {
    const previousGithubToken = process.env.GITHUB_TOKEN;
    const previousPublicToken = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    const previousAdapter = axiosUnauthenticated.defaults.adapter;
    const authorizationHeaders: unknown[] = [];

    process.env.GITHUB_TOKEN = "server-token";
    delete process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    axiosUnauthenticated.defaults.adapter = async (config) => {
      authorizationHeaders.push(config.headers.get("Authorization"));
      if (authorizationHeaders.length === 1) {
        const response = {
          data: "",
          status: 404,
          statusText: "Not Found",
          headers: {},
          config,
        };
        throw new AxiosError(
          "Not Found",
          AxiosError.ERR_BAD_REQUEST,
          config,
          undefined,
          response,
        );
      }

      return {
        data: "# Private lesson",
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };

    try {
      const markdown = await GithubService.getMarkdown(
        "test-content/private-lesson",
      );

      assert.equal(markdown, "# Private lesson");
      assert.deepEqual(authorizationHeaders, [
        undefined,
        "Bearer server-token",
      ]);
    } finally {
      axiosUnauthenticated.defaults.adapter = previousAdapter;
      restoreEnvironment("GITHUB_TOKEN", previousGithubToken);
      restoreEnvironment("NEXT_PUBLIC_GITHUB_TOKEN", previousPublicToken);
    }
  });
});
