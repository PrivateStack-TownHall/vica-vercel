export type EntityKind =
  | "program"
  | "module"
  | "lesson"
  | "assignment"
  | "resource";

export interface SlugifyOptions {
  /**
   * Strip leading numeric ordering prefixes such as "1 - JavaScript" or "01. Intro".
   * Defaults to true.
   */
  stripOrderPrefix?: boolean;
  /**
   * Optional explicit non-empty fallback when input normalizes to an empty string.
   * When omitted, slugify throws instead of silently returning "".
   */
  fallback?: string;
}

const CHAR_TRANSLITERATIONS: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  đ: "d",
  ð: "d",
  ł: "l",
  þ: "th",
};

const LEADING_ORDER_PREFIX = /^\d+(?:\s+[-–—]\s+|\s*[.)]\s+)/;

function normalizeRawSlug(input: string): string {
  return input
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[ßæœøđðłþ]/g, (char) => CHAR_TRANSLITERATIONS[char] ?? char)
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Deterministic 64-bit FNV-1a hex digest (runtime-independent: works in Node & browser).
 */
export function shortHash(value: string, length = 12): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  const hex = `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;

  return hex.slice(0, length);
}

/**
 * Deterministic stable entity ID derived from kind + githubPath (never title alone).
 */
export function createStableId(kind: EntityKind, githubPath: string): string {
  const normalizedPath = githubPath.trim().replace(/\\/g, "/");
  if (!normalizedPath) {
    throw new Error(`Cannot create stable ID for "${kind}" without a non-empty githubPath`);
  }
  return `${kind}-${shortHash(`${kind}:${normalizedPath}`, 12)}`;
}

/**
 * Shared slug generator:
 * - Trims whitespace & optionally strips leading ordering prefixes (e.g. "1 - JavaScript" -> "javascript")
 * - Transliterates accented Latin characters
 * - Normalizes to lowercase and collapses any separator run to a single "-"
 * - Removes leading/trailing "-"
 * - Never silently returns an empty string
 */
export function slugify(text: string, options: SlugifyOptions = {}): string {
  const { stripOrderPrefix = true, fallback } = options;

  const trimmed = text.trim();
  const withoutPrefix = stripOrderPrefix
    ? trimmed.replace(LEADING_ORDER_PREFIX, "")
    : trimmed;

  const candidate = normalizeRawSlug(withoutPrefix) || normalizeRawSlug(trimmed);

  if (candidate) {
    return candidate;
  }

  if (fallback !== undefined) {
    const normalizedFallback = normalizeRawSlug(fallback);
    if (normalizedFallback) {
      return normalizedFallback;
    }
  }

  throw new Error(`Cannot generate non-empty slug from input: "${text}"`);
}

/**
 * Extracts a resource's relative path inside its module's resources directory
 * while preserving directory segment boundaries.
 */
export function extractResourceRelativePath(
  githubPath: string,
  moduleGithubPath?: string,
): string {
  const normalizedPath = githubPath
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\/+|\/+$/g, "");

  if (!normalizedPath) {
    return "";
  }

  let relative = normalizedPath;

  if (moduleGithubPath) {
    const normalizedModule = moduleGithubPath
      .trim()
      .replace(/\\/g, "/")
      .replace(/^\/+|\/+$/g, "");

    if (
      normalizedModule &&
      relative.toLowerCase().startsWith(`${normalizedModule.toLowerCase()}/`)
    ) {
      relative = relative.slice(normalizedModule.length + 1);
    }
  }

  const resourcesMarkerMatch = /(?:^|\/)resources\/(.+)$/i.exec(relative);
  if (resourcesMarkerMatch?.[1]) {
    return resourcesMarkerMatch[1];
  }

  return relative;
}

/**
 * Generates a resource slug scoped to its parent module while preserving
 * separation between folder segments and file name / extension.
 * Never strips "/" without separating segments.
 */
export function slugifyResourcePath(
  githubPath: string,
  moduleGithubPath?: string,
): string {
  const relative = extractResourceRelativePath(githubPath, moduleGithubPath);
  const rawSegments = relative
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (rawSegments.length === 0) {
    return `resource-${shortHash(githubPath, 8)}`;
  }

  const sluggedSegments = rawSegments.map((segment, index) => {
    const isFileSegment = index === rawSegments.length - 1;
    return slugify(segment, {
      stripOrderPrefix: !isFileSegment,
      fallback: `part-${shortHash(`${githubPath}:${index}:${segment}`, 6)}`,
    });
  });

  return sluggedSegments.join("-");
}

export interface SlugCandidate {
  identity: string;
  baseSlug: string;
}

function compareIdentity(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Deterministically resolves slug collisions within a single parent scope.
 * - Order-independent: colliding siblings are sorted by their stable identity (githubPath).
 * - Rejects duplicate identities instead of silently overwriting entries.
 * - Reserves every distinct base slug for its lexicographically first item before assigning
 *   numeric suffixes ("-2", "-3", ...), preventing cascading collisions across groups.
 */
export function resolveUniqueSlugs(
  candidates: readonly SlugCandidate[],
): Map<string, string> {
  const seenIdentities = new Set<string>();
  const groups = new Map<string, SlugCandidate[]>();

  for (const candidate of candidates) {
    if (seenIdentities.has(candidate.identity)) {
      throw new Error(
        `Duplicate entity identity detected in slug scope: "${candidate.identity}"`,
      );
    }
    seenIdentities.add(candidate.identity);

    const normalizedBase = slugify(candidate.baseSlug, {
      stripOrderPrefix: false,
      fallback: `item-${shortHash(candidate.identity, 8)}`,
    });

    const list = groups.get(normalizedBase);
    if (list) {
      list.push({ identity: candidate.identity, baseSlug: normalizedBase });
    } else {
      groups.set(normalizedBase, [
        { identity: candidate.identity, baseSlug: normalizedBase },
      ]);
    }
  }

  const resolved = new Map<string, string>();
  const used = new Set<string>();
  const sortedGroups = new Map<string, SlugCandidate[]>();

  // Pass 1: reserve every distinct base slug for its lexicographically first identity.
  const allBaseSlugs = [...groups.keys()].sort(compareIdentity);
  for (const baseSlug of allBaseSlugs) {
    const sortedList = [...(groups.get(baseSlug) ?? [])].sort((a, b) =>
      compareIdentity(a.identity, b.identity),
    );
    sortedGroups.set(baseSlug, sortedList);

    const primary = sortedList[0];
    resolved.set(primary.identity, baseSlug);
    used.add(baseSlug);
  }

  // Pass 2: assign deterministic suffixes for colliding siblings without stealing reserved slugs.
  for (const baseSlug of allBaseSlugs) {
    const sortedList = sortedGroups.get(baseSlug) ?? [];
    if (sortedList.length <= 1) {
      continue;
    }

    let suffix = 2;
    for (let index = 1; index < sortedList.length; index += 1) {
      let assigned = `${baseSlug}-${suffix}`;
      while (used.has(assigned)) {
        suffix += 1;
        assigned = `${baseSlug}-${suffix}`;
      }

      resolved.set(sortedList[index].identity, assigned);
      used.add(assigned);
      suffix += 1;
    }
  }

  return resolved;
}

/**
 * Computes the legacy slug format previously generated by VICA,
 * derived directly from githubPath for deterministic legacy URL redirects.
 */
export function legacySlugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export function deriveLegacySlug(kind: EntityKind, githubPath: string): string | null {
  const normalized = githubPath.trim().replace(/\\/g, "/");
  if (!normalized) {
    return null;
  }

  if (kind === "resource") {
    return legacySlugify(normalized);
  }

  const segments = normalized.split("/").filter(Boolean);

  if (kind === "program" && segments.length >= 1) {
    return legacySlugify(segments[0]);
  }

  if (kind === "module" && segments.length >= 2) {
    return `${legacySlugify(segments[0])}-${legacySlugify(segments[1])}`;
  }

  if ((kind === "lesson" || kind === "assignment") && segments.length >= 4) {
    return `${legacySlugify(segments[0])}-${legacySlugify(segments[1])}-${legacySlugify(segments[3])}`;
  }

  return null;
}

export default slugify;
