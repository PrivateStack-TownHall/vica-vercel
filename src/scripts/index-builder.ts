import {
  createStableId,
  resolveUniqueSlugs,
  shortHash,
  slugify,
  slugifyResourcePath,
} from "../utils/slugify";

import type {
  Assignment,
  IndexData,
  Lesson,
  Module,
  Program,
  Resource,
} from "./types";

export interface RawEntitySource {
  title: string;
  githubPath: string;
}

export interface RawResourceSource extends RawEntitySource {
  downloadUrl?: string | null;
}

export interface RawModuleTree extends RawEntitySource {
  lessons: RawEntitySource[];
  assignments: RawEntitySource[];
  resources: RawResourceSource[];
}

export interface RawProgramTree extends RawEntitySource {
  modules: RawModuleTree[];
}

function buildItemSlug(title: string, githubPath: string, prefix: string): string {
  return slugify(title, {
    fallback: `${prefix}-${shortHash(githubPath, 8)}`,
  });
}

/**
 * Returns true when a path inside `resources/` is the GitHub navigation stub
 * `resources/README.md` rather than a real downloadable learning asset.
 */
export function isPlaceholderResourcePath(githubPath: string): boolean {
  const normalized = githubPath.trim().replace(/\\/g, "/");
  const segments = normalized.split("/").filter(Boolean);
  // Pattern: {program}/{module}/resources/README.md
  return (
    segments.length === 4 &&
    segments[2].toLowerCase() === "resources" &&
    segments[3].toLowerCase() === "readme.md"
  );
}

/**
 * Parses ordered child folder names from a module section index `README.md`
 * (e.g. `- [Assignment 1 - ...](./Inisialisasi%20Repository/README.md)`).
 */
export function parseOrderedChildNamesFromIndexMarkdown(
  markdown: string,
): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();
  const linkRegex = /\[[^\]]*\]\(([^)]+)\)/g;

  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(markdown)) !== null) {
    const rawHref = match[1].trim().split("#")[0].split("?")[0];
    if (!rawHref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(rawHref)) {
      continue;
    }

    const cleaned = rawHref.replace(/^\.\//, "").replace(/\/+$/g, "");
    const parts = cleaned.split("/").filter(Boolean);
    if (parts.length === 0 || parts[0] === "." || parts[0] === "..") {
      continue;
    }

    // Expect `{childFolder}` or `{childFolder}/README.md`
    if (
      parts.length > 2 ||
      (parts.length === 2 && parts[1].toLowerCase() !== "readme.md")
    ) {
      continue;
    }

    let folderName = parts[0];
    try {
      folderName = decodeURIComponent(folderName);
    } catch {
      // Keep raw segment if percent-encoding is malformed
    }

    const trimmed = folderName.trim();
    if (!trimmed || trimmed.toLowerCase() === "readme.md") {
      continue;
    }

    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      ordered.push(trimmed);
    }
  }

  return ordered;
}

/**
 * Sorts child items according to the curriculum order declared in the section's
 * `README.md`, falling back to deterministic `githubPath` order for unlisted items.
 */
export function sortChildrenByIndexOrder<
  T extends { title: string; githubPath: string },
>(items: readonly T[], orderedNames: readonly string[]): T[] {
  const exactOrder = new Map<string, number>();
  const lowerOrder = new Map<string, number>();

  orderedNames.forEach((name, idx) => {
    if (!exactOrder.has(name)) {
      exactOrder.set(name, idx);
    }
    const lower = name.toLowerCase();
    if (!lowerOrder.has(lower)) {
      lowerOrder.set(lower, idx);
    }
  });

  const getRank = (title: string): number | undefined =>
    exactOrder.get(title) ?? lowerOrder.get(title.toLowerCase());

  return [...items].sort((a, b) => {
    const rankA = getRank(a.title);
    const rankB = getRank(b.title);

    if (rankA !== undefined && rankB !== undefined && rankA !== rankB) {
      return rankA - rankB;
    }
    if (rankA !== undefined && rankB === undefined) {
      return -1;
    }
    if (rankA === undefined && rankB !== undefined) {
      return 1;
    }

    if (a.githubPath < b.githubPath) return -1;
    if (a.githubPath > b.githubPath) return 1;
    return 0;
  });
}

/**
 * Pure, deterministic builder that transforms a hierarchical syllabus tree
 * into a flat static IndexData with scoped slugs, collision resolution,
 * and githubPath-derived stable IDs.
 */
export function buildIndexData(programTrees: readonly RawProgramTree[]): IndexData {
  const programs: Program[] = [];
  const modules: Module[] = [];
  const lessons: Lesson[] = [];
  const assignments: Assignment[] = [];
  const resources: Resource[] = [];

  const programSlugs = resolveUniqueSlugs(
    programTrees.map((program) => ({
      identity: program.githubPath,
      baseSlug: buildItemSlug(program.title, program.githubPath, "program"),
    })),
  );

  for (const programTree of programTrees) {
    const programSlug = programSlugs.get(programTree.githubPath)!;

    programs.push({
      id: createStableId("program", programTree.githubPath),
      slug: programSlug,
      title: programTree.title,
      githubPath: programTree.githubPath,
    });

    const moduleSlugs = resolveUniqueSlugs(
      programTree.modules.map((moduleTree) => ({
        identity: moduleTree.githubPath,
        baseSlug: buildItemSlug(moduleTree.title, moduleTree.githubPath, "module"),
      })),
    );

    for (const moduleTree of programTree.modules) {
      const moduleSlug = moduleSlugs.get(moduleTree.githubPath)!;

      modules.push({
        id: createStableId("module", moduleTree.githubPath),
        slug: moduleSlug,
        title: moduleTree.title,
        programSlug,
        githubPath: moduleTree.githubPath,
      });

      const lessonSlugs = resolveUniqueSlugs(
        moduleTree.lessons.map((lesson) => ({
          identity: lesson.githubPath,
          baseSlug: buildItemSlug(lesson.title, lesson.githubPath, "lesson"),
        })),
      );

      for (const lesson of moduleTree.lessons) {
        lessons.push({
          id: createStableId("lesson", lesson.githubPath),
          slug: lessonSlugs.get(lesson.githubPath)!,
          title: lesson.title,
          programSlug,
          moduleSlug,
          githubPath: lesson.githubPath,
        });
      }

      const assignmentSlugs = resolveUniqueSlugs(
        moduleTree.assignments.map((assignment) => ({
          identity: assignment.githubPath,
          baseSlug: buildItemSlug(
            assignment.title,
            assignment.githubPath,
            "assignment",
          ),
        })),
      );

      for (const assignment of moduleTree.assignments) {
        assignments.push({
          id: createStableId("assignment", assignment.githubPath),
          slug: assignmentSlugs.get(assignment.githubPath)!,
          title: assignment.title,
          programSlug,
          moduleSlug,
          githubPath: assignment.githubPath,
        });
      }

      const resourceSlugs = resolveUniqueSlugs(
        moduleTree.resources.map((resource) => ({
          identity: resource.githubPath,
          baseSlug: slugifyResourcePath(
            resource.githubPath,
            moduleTree.githubPath,
          ),
        })),
      );

      for (const resource of moduleTree.resources) {
        resources.push({
          id: createStableId("resource", resource.githubPath),
          slug: resourceSlugs.get(resource.githubPath)!,
          title: resource.title,
          programSlug,
          moduleSlug,
          githubPath: resource.githubPath,
          downloadUrl: resource.downloadUrl ?? null,
        });
      }
    }
  }

  const result: IndexData = {
    programs,
    modules,
    lessons,
    assignments,
    resources,
  };

  assertIndexIntegrity(result);

  return result;
}

const VALID_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface IndexIntegrityIssue {
  code:
    | "INVALID_SLUG"
    | "DUPLICATE_ID"
    | "DUPLICATE_SLUG"
    | "DUPLICATE_GITHUB_PATH"
    | "ORPHAN_PARENT";
  entity: string;
  key: string;
  message: string;
}

/**
 * Validates that an IndexData snapshot has zero duplicate IDs, zero duplicate
 * scoped slugs, zero invalid slug formats, and valid parent references.
 */
export function validateIndexIntegrity(index: IndexData): IndexIntegrityIssue[] {
  const issues: IndexIntegrityIssue[] = [];
  const seenIds = new Set<string>();
  const programSlugs = new Set<string>();
  const moduleKeys = new Set<string>();

  const checkId = (entity: string, id: string) => {
    if (!id || seenIds.has(id)) {
      issues.push({
        code: "DUPLICATE_ID",
        entity,
        key: id,
        message: `Duplicate or empty entity id "${id}" on ${entity}`,
      });
    } else {
      seenIds.add(id);
    }
  };

  const checkSlugFormat = (entity: string, slug: string) => {
    if (!VALID_SLUG_REGEX.test(slug)) {
      issues.push({
        code: "INVALID_SLUG",
        entity,
        key: slug,
        message: `Invalid slug "${slug}" on ${entity}`,
      });
    }
  };

  const programPaths = new Set<string>();
  for (const program of index.programs) {
    checkId("program", program.id);
    checkSlugFormat("program", program.slug);

    if (programSlugs.has(program.slug)) {
      issues.push({
        code: "DUPLICATE_SLUG",
        entity: "program",
        key: program.slug,
        message: `Duplicate program slug "${program.slug}"`,
      });
    } else {
      programSlugs.add(program.slug);
    }

    if (!program.githubPath || programPaths.has(program.githubPath)) {
      issues.push({
        code: "DUPLICATE_GITHUB_PATH",
        entity: "program",
        key: program.githubPath,
        message: `Duplicate or empty program githubPath "${program.githubPath}"`,
      });
    } else {
      programPaths.add(program.githubPath);
    }
  }

  const modulePaths = new Set<string>();
  for (const mod of index.modules) {
    checkId("module", mod.id);
    checkSlugFormat("module", mod.slug);

    if (!programSlugs.has(mod.programSlug)) {
      issues.push({
        code: "ORPHAN_PARENT",
        entity: "module",
        key: `${mod.programSlug}/${mod.slug}`,
        message: `Module "${mod.slug}" references unknown programSlug "${mod.programSlug}"`,
      });
    }

    const key = `${mod.programSlug}/${mod.slug}`;
    if (moduleKeys.has(key)) {
      issues.push({
        code: "DUPLICATE_SLUG",
        entity: "module",
        key,
        message: `Duplicate module slug "${mod.slug}" in program "${mod.programSlug}"`,
      });
    } else {
      moduleKeys.add(key);
    }

    if (!mod.githubPath || modulePaths.has(mod.githubPath)) {
      issues.push({
        code: "DUPLICATE_GITHUB_PATH",
        entity: "module",
        key: mod.githubPath,
        message: `Duplicate or empty module githubPath "${mod.githubPath}"`,
      });
    } else {
      modulePaths.add(mod.githubPath);
    }
  }

  const checkChildCollection = (
    entity: "lesson" | "assignment" | "resource",
    items: readonly {
      id: string;
      slug: string;
      programSlug: string;
      moduleSlug: string;
      githubPath: string;
    }[],
  ) => {
    const scopedSlugs = new Set<string>();
    const paths = new Set<string>();

    for (const item of items) {
      checkId(entity, item.id);
      checkSlugFormat(entity, item.slug);

      const parentKey = `${item.programSlug}/${item.moduleSlug}`;
      if (!moduleKeys.has(parentKey)) {
        issues.push({
          code: "ORPHAN_PARENT",
          entity,
          key: `${parentKey}/${item.slug}`,
          message: `${entity} "${item.slug}" references unknown module "${parentKey}"`,
        });
      }

      const key = `${parentKey}/${item.slug}`;
      if (scopedSlugs.has(key)) {
        issues.push({
          code: "DUPLICATE_SLUG",
          entity,
          key,
          message: `Duplicate ${entity} slug "${item.slug}" in "${parentKey}"`,
        });
      } else {
        scopedSlugs.add(key);
      }

      if (!item.githubPath || paths.has(item.githubPath)) {
        issues.push({
          code: "DUPLICATE_GITHUB_PATH",
          entity,
          key: item.githubPath,
          message: `Duplicate or empty ${entity} githubPath "${item.githubPath}"`,
        });
      } else {
        paths.add(item.githubPath);
      }
    }
  };

  checkChildCollection("lesson", index.lessons);
  checkChildCollection("assignment", index.assignments);
  checkChildCollection("resource", index.resources);

  return issues;
}

export function assertIndexIntegrity(index: IndexData): void {
  const issues = validateIndexIntegrity(index);
  if (issues.length > 0) {
    const summary = issues
      .slice(0, 5)
      .map((issue) => `[${issue.code}] ${issue.message}`)
      .join("; ");
    throw new Error(
      `Index integrity check failed (${issues.length} issue(s)): ${summary}`,
    );
  }
}
