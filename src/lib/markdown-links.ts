import {
  getAssignmentPath,
  getLessonPath,
  getModulePath,
  getProgramPath,
  getResourcePath,
  ROUTES,
} from "@/constants/routes";
import { data as defaultIndexData } from "@/lib/data";
import type { IndexData } from "@/scripts/types";
import {
  GITHUB_BRANCH,
  GITHUB_OWNER,
  GITHUB_REPO,
} from "@/services/constant";

export interface GithubRawConfig {
  owner?: string;
  repo?: string;
  branch?: string;
}

const SAFE_PROTOCOL_REGEX = /^(?:https?:|mailto:|tel:)/i;

function sanitizeUrlScheme(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  const colonIdx = trimmed.indexOf(":");
  const slashIdx = trimmed.indexOf("/");
  const hashIdx = trimmed.indexOf("#");
  const queryIdx = trimmed.indexOf("?");

  const hasExplicitScheme =
    colonIdx > 0 &&
    (slashIdx === -1 || colonIdx < slashIdx) &&
    (hashIdx === -1 || colonIdx < hashIdx) &&
    (queryIdx === -1 || colonIdx < queryIdx);

  if (hasExplicitScheme && !SAFE_PROTOCOL_REGEX.test(trimmed)) {
    return "";
  }

  return trimmed;
}

function decodeSegmentSafe(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function resolveRelativeRepoPath(basePath: string, relHref: string): string | null {
  const stack = basePath
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean);

  const relSegments = relHref.replace(/\\/g, "/").split("/");

  for (const rawSeg of relSegments) {
    if (!rawSeg || rawSeg === ".") {
      continue;
    }
    const seg = decodeSegmentSafe(rawSeg);
    if (seg === ".") {
      continue;
    }
    if (seg === "..") {
      if (stack.length === 0) {
        return null;
      }
      stack.pop();
    } else {
      stack.push(seg);
    }
  }

  return stack.join("/");
}

const routeLookupCache = new WeakMap<IndexData, Map<string, string>>();

function getRouteLookupMap(index: IndexData): Map<string, string> {
  const cached = routeLookupCache.get(index);
  if (cached) {
    return cached;
  }

  const map = new Map<string, string>();
  map.set("", ROUTES.HOME);

  for (const program of index.programs) {
    map.set(program.githubPath.toLowerCase(), getProgramPath(program.slug));
  }

  for (const mod of index.modules) {
    const moduleRoute = getModulePath(mod.programSlug, mod.slug);
    const modKey = mod.githubPath.toLowerCase();
    map.set(modKey, moduleRoute);
    map.set(`${modKey}/lessons`, moduleRoute);
    map.set(`${modKey}/assignments`, moduleRoute);
    map.set(`${modKey}/resources`, moduleRoute);
  }

  for (const lesson of index.lessons) {
    map.set(
      lesson.githubPath.toLowerCase(),
      getLessonPath(lesson.programSlug, lesson.moduleSlug, lesson.slug),
    );
  }

  for (const assignment of index.assignments) {
    map.set(
      assignment.githubPath.toLowerCase(),
      getAssignmentPath(
        assignment.programSlug,
        assignment.moduleSlug,
        assignment.slug,
      ),
    );
  }

  for (const resource of index.resources) {
    map.set(
      resource.githubPath.toLowerCase(),
      getResourcePath(
        resource.programSlug,
        resource.moduleSlug,
        resource.slug,
      ),
    );
  }

  routeLookupCache.set(index, map);
  return map;
}

/**
 * Resolves URLs inside Syllabus Markdown files:
 * - Unsafe schemes (`javascript:`, `data:`, `vbscript:`) -> `""`
 * - Absolute URLs (`https://...`), `#anchors`, `/paths` -> preserved
 * - Relative `README.md` or syllabus folder links (`../README.md`, `./Branching/README.md`)
 *   -> mapped directly to canonical VICA routes (`/programs/...`)
 * - Relative static assets (`./career-path.svg`, `./MA banner.png`)
 *   -> mapped to `https://raw.githubusercontent.com/{owner}/{repo}/{branch}/...`
 */
export function resolveSyllabusMarkdownUrl(
  rawUrl: string,
  basePath?: string,
  index: IndexData = defaultIndexData,
  repoConfig: GithubRawConfig = {
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
    branch: GITHUB_BRANCH,
  },
): string {
  const safeUrl = sanitizeUrlScheme(rawUrl);
  if (!safeUrl || !basePath) {
    return safeUrl;
  }

  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(safeUrl)) {
    return safeUrl;
  }

  const hashIndex = safeUrl.indexOf("#");
  const hash = hashIndex >= 0 ? safeUrl.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? safeUrl.slice(0, hashIndex) : safeUrl;
  const pathPart = withoutHash.split("?")[0];

  const resolvedRepoPath = resolveRelativeRepoPath(basePath, pathPart);
  if (resolvedRepoPath === null) {
    return safeUrl;
  }

  const lookup = getRouteLookupMap(index);
  const lowerResolved = resolvedRepoPath.toLowerCase();

  // Direct entity/resource match (e.g. direct link to an indexed resource or folder)
  const directRoute = lookup.get(lowerResolved);
  if (directRoute) {
    return `${directRoute}${hash}`;
  }

  // Strip trailing `README.md` to match syllabus root, program, module, section, lesson, or assignment
  if (lowerResolved === "readme.md" || lowerResolved.endsWith("/readme.md")) {
    const entityKey =
      lowerResolved === "readme.md"
        ? ""
        : lowerResolved.slice(0, -"/readme.md".length);
    const matchedRoute = lookup.get(entityKey);
    if (matchedRoute) {
      return `${matchedRoute}${hash}`;
    }
  }

  // Non-README relative asset (images, SVGs, downloadable files) -> GitHub raw URL
  const { owner, repo, branch = "master" } = repoConfig;
  if (!owner || !repo) {
    return safeUrl;
  }

  const encodedAssetPath = resolvedRepoPath
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodedAssetPath}${hash}`;
}
