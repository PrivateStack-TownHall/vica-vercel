import { data as defaultIndexData } from "@/lib/data";

export interface AllowedGithubRepo {
  owner?: string;
  repo?: string;
}

const ALLOWED_DOWNLOAD_HOST = "raw.githubusercontent.com";

function hasPathTraversal(pathname: string): boolean {
  const segments = pathname.split("/");
  for (const segment of segments) {
    let decoded = segment;
    try {
      decoded = decodeURIComponent(segment);
    } catch {
      return true;
    }

    if (
      decoded === ".." ||
      decoded === "." ||
      decoded.includes("/") ||
      decoded.includes("\\")
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Validates that a requested proxy download URL is an HTTPS URL pointing to
 * raw.githubusercontent.com for the configured syllabus repository (or an
 * explicitly indexed resource URL when repo env vars are absent).
 */
export function validateDownloadUrl(
  rawUrl: string,
  allowedRepo: AllowedGithubRepo = {
    owner: process.env.NEXT_PUBLIC_GITHUB_OWNER,
    repo: process.env.NEXT_PUBLIC_GITHUB_REPO,
  },
): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") {
    return null;
  }

  if (parsed.username || parsed.password || parsed.port) {
    return null;
  }

  if (parsed.hostname.toLowerCase() !== ALLOWED_DOWNLOAD_HOST) {
    return null;
  }

  if (hasPathTraversal(parsed.pathname)) {
    return null;
  }

  const pathSegments = parsed.pathname.split("/").filter(Boolean);
  // Expect at least: /{owner}/{repo}/{branch}/{file}
  if (pathSegments.length < 4) {
    return null;
  }

  if (allowedRepo.owner && allowedRepo.repo) {
    const [urlOwner, urlRepo] = pathSegments;
    if (
      urlOwner.toLowerCase() !== allowedRepo.owner.toLowerCase() ||
      urlRepo.toLowerCase() !== allowedRepo.repo.toLowerCase()
    ) {
      return null;
    }
    return parsed;
  }

  // Fallback when env vars are unset: only allow URLs explicitly present in index.json
  const normalizedTarget = parsed.toString();
  const isIndexed = defaultIndexData.resources.some(
    (resource) => resource.downloadUrl === normalizedTarget,
  );
  return isIndexed ? parsed : null;
}

/**
 * Extracts and sanitizes a safe filename for Content-Disposition headers.
 */
export function sanitizeDownloadFilename(url: URL): string {
  const rawSegment = url.pathname.split("/").pop() || "";

  let decoded = rawSegment;
  try {
    decoded = decodeURIComponent(rawSegment);
  } catch {
    decoded = rawSegment;
  }

  const sanitized = decoded
    .replace(/[\x00-\x1f\x7f]/g, "")
    .replace(/["\\/;:<>|?*]/g, "_")
    .trim();

  if (!sanitized || sanitized === "." || sanitized === "..") {
    return "download";
  }

  return sanitized;
}
