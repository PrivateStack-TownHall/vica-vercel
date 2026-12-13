export function getGithubToken(
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  return env.GITHUB_TOKEN || env.NEXT_PUBLIC_GITHUB_TOKEN;
}

export function shouldAttachGithubToken(
  url: string | undefined,
  baseUrl?: string,
): boolean {
  if (!url) {
    return false;
  }

  try {
    return new URL(url, baseUrl).hostname === "api.github.com";
  } catch {
    return false;
  }
}

export function shouldRetryWithGithubToken(
  status: number | undefined,
  token: string | undefined,
): boolean {
  return Boolean(token) && (status === 401 || status === 404);
}
