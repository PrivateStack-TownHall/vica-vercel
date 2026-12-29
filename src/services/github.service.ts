import { isAxiosError } from "axios";
import { cache } from "react";

import { axiosUnauthenticated } from "@/lib/axios";
import {
  getGithubToken,
  shouldRetryWithGithubToken,
} from "@/lib/github-auth";
import { GITHUB_BRANCH, GITHUB_OWNER, GITHUB_REPO } from "./constant";

function getGithubErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
}

function encodeGithubPath(filePath: string): string {
  return filePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

class GithubService {
  private static requestRaw = cache(async (path: string) => {
    const url = GithubService.getRawUrl(path);
    const token = typeof window === "undefined" ? getGithubToken() : undefined;

    try {
      const response = await axiosUnauthenticated.get(url, {
        responseType: "text",
      });

      return response.data;
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (shouldRetryWithGithubToken(status, token)) {
        try {
          const response = await axiosUnauthenticated.get(url, {
            responseType: "text",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          return response.data;
        } catch (authError: unknown) {
          throw new Error(
            getGithubErrorMessage(authError, `Failed to load markdown: ${path}`),
          );
        }
      }

      throw new Error(
        getGithubErrorMessage(error, `Failed to load markdown: ${path}`),
      );
    }
  });

  static async getMarkdown(path: string): Promise<string> {
    return this.requestRaw(path);
  }

  static getRawUrl(path: string): string {
    return `https://raw.githubusercontent.com/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_REPO)}/${encodeURIComponent(GITHUB_BRANCH)}/${encodeGithubPath(path)}`;
  }
}

export default GithubService;
