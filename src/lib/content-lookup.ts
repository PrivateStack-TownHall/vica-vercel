import {
  getAssignmentPath,
  getLessonPath,
  getModulePath,
  getProgramPath,
  getResourcePath,
} from "@/constants/routes";
import type { Assignment } from "@/features/assignments/types/assignment.type";
import type { Lesson } from "@/features/lessons/types/lesson.type";
import type { Module } from "@/features/modules/types/module.type";
import type { Program } from "@/features/programs/types/program.type";
import type {
  Resource,
  ResourceType,
} from "@/features/resources/types/resource.type";
import { data as defaultIndexData } from "@/lib/data";
import type {
  Assignment as IndexAssignment,
  IndexData,
  Lesson as IndexLesson,
  Module as IndexModule,
  Program as IndexProgram,
  Resource as IndexResource,
} from "@/scripts/types";
import { deriveLegacySlug, type EntityKind } from "@/utils/slugify";

function toProgram(
  program: IndexProgram,
  modules: Module[] = [],
): Program {
  return {
    id: program.id,
    slug: program.slug,
    title: program.title,
    githubPath: program.githubPath,
    description: "",
    level: "",
    modules,
    createdAt: "",
    updatedAt: "",
  };
}

function toLesson(
  lesson: IndexLesson,
  programTitle?: string,
  moduleTitle?: string,
): Lesson {
  return {
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    githubPath: lesson.githubPath,
    programSlug: lesson.programSlug,
    moduleSlug: lesson.moduleSlug,
    programTitle,
    moduleTitle,
    description: "",
    createdAt: "",
    updatedAt: "",
  };
}

function toAssignment(
  assignment: IndexAssignment,
  programTitle?: string,
  moduleTitle?: string,
): Assignment {
  return {
    id: assignment.id,
    slug: assignment.slug,
    title: assignment.title,
    githubPath: assignment.githubPath,
    programSlug: assignment.programSlug,
    moduleSlug: assignment.moduleSlug,
    programTitle,
    moduleTitle,
    description: "",
    createdAt: "",
    updatedAt: "",
  };
}

function inferResourceType(title: string, githubPath: string): ResourceType {
  const fileName = (title || githubPath.split("/").pop() || "").trim();
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot > 0 && lastDot < fileName.length - 1) {
    return fileName.slice(lastDot + 1).toLowerCase() as ResourceType;
  }
  return "file";
}

function toResource(
  resource: IndexResource,
  programTitle?: string,
  moduleTitle?: string,
): Resource {
  return {
    id: resource.id,
    slug: resource.slug,
    title: resource.title,
    description: "",
    type: inferResourceType(resource.title, resource.githubPath),
    size: "-",
    programSlug: resource.programSlug,
    moduleSlug: resource.moduleSlug,
    programTitle,
    moduleTitle,
    githubPath: resource.githubPath,
    downloadUrl: resource.downloadUrl ?? undefined,
    createdAt: "",
    updatedAt: "",
  };
}

interface GroupedChildren {
  lessonsByModule: Map<string, IndexLesson[]>;
  assignmentsByModule: Map<string, IndexAssignment[]>;
  resourcesByModule: Map<string, IndexResource[]>;
}

function groupByModuleKey<
  T extends { programSlug: string; moduleSlug: string },
>(items: readonly T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = `${item.programSlug}/${item.moduleSlug}`;
    const list = map.get(key);
    if (list) {
      list.push(item);
    } else {
      map.set(key, [item]);
    }
  }
  return map;
}

function buildGroupedChildren(index: IndexData): GroupedChildren {
  return {
    lessonsByModule: groupByModuleKey(index.lessons),
    assignmentsByModule: groupByModuleKey(index.assignments),
    resourcesByModule: groupByModuleKey(index.resources),
  };
}

function toModule(
  mod: IndexModule,
  index: IndexData,
  programTitle?: string,
  grouped?: GroupedChildren,
): Module {
  const moduleKey = `${mod.programSlug}/${mod.slug}`;

  const rawLessons = grouped
    ? (grouped.lessonsByModule.get(moduleKey) ?? [])
    : index.lessons.filter(
        (item) =>
          item.programSlug === mod.programSlug && item.moduleSlug === mod.slug,
      );

  const rawAssignments = grouped
    ? (grouped.assignmentsByModule.get(moduleKey) ?? [])
    : index.assignments.filter(
        (item) =>
          item.programSlug === mod.programSlug && item.moduleSlug === mod.slug,
      );

  const rawResources = grouped
    ? (grouped.resourcesByModule.get(moduleKey) ?? [])
    : index.resources.filter(
        (item) =>
          item.programSlug === mod.programSlug && item.moduleSlug === mod.slug,
      );

  return {
    id: mod.id,
    slug: mod.slug,
    title: mod.title,
    githubPath: mod.githubPath,
    programSlug: mod.programSlug,
    programTitle,
    description: "",
    lessons: rawLessons.map((item) => toLesson(item, programTitle, mod.title)),
    assignments: rawAssignments.map((item) =>
      toAssignment(item, programTitle, mod.title),
    ),
    resources: rawResources.map((item) =>
      toResource(item, programTitle, mod.title),
    ),
    createdAt: "",
    updatedAt: "",
  };
}

function getProgramTitleMap(index: IndexData): Map<string, string> {
  return new Map(index.programs.map((program) => [program.slug, program.title]));
}

function getModuleTitleMap(index: IndexData): Map<string, string> {
  return new Map(
    index.modules.map((mod) => [`${mod.programSlug}/${mod.slug}`, mod.title]),
  );
}

export function listPrograms(index: IndexData = defaultIndexData): Program[] {
  const grouped = buildGroupedChildren(index);
  const modulesByProgram = new Map<string, IndexModule[]>();
  for (const mod of index.modules) {
    const list = modulesByProgram.get(mod.programSlug);
    if (list) {
      list.push(mod);
    } else {
      modulesByProgram.set(mod.programSlug, [mod]);
    }
  }

  return index.programs.map((program) => {
    const programModules = (modulesByProgram.get(program.slug) ?? []).map(
      (mod) => toModule(mod, index, program.title, grouped),
    );

    return toProgram(program, programModules);
  });
}

export function listModules(index: IndexData = defaultIndexData): Module[] {
  const programTitles = getProgramTitleMap(index);
  const grouped = buildGroupedChildren(index);
  return index.modules.map((mod) =>
    toModule(mod, index, programTitles.get(mod.programSlug), grouped),
  );
}

export function listLessons(index: IndexData = defaultIndexData): Lesson[] {
  const programTitles = getProgramTitleMap(index);
  const moduleTitles = getModuleTitleMap(index);

  return index.lessons.map((lesson) =>
    toLesson(
      lesson,
      programTitles.get(lesson.programSlug),
      moduleTitles.get(`${lesson.programSlug}/${lesson.moduleSlug}`),
    ),
  );
}

export function listAssignments(
  index: IndexData = defaultIndexData,
): Assignment[] {
  const programTitles = getProgramTitleMap(index);
  const moduleTitles = getModuleTitleMap(index);

  return index.assignments.map((assignment) =>
    toAssignment(
      assignment,
      programTitles.get(assignment.programSlug),
      moduleTitles.get(`${assignment.programSlug}/${assignment.moduleSlug}`),
    ),
  );
}

export function listResources(index: IndexData = defaultIndexData): Resource[] {
  const programTitles = getProgramTitleMap(index);
  const moduleTitles = getModuleTitleMap(index);

  return index.resources.map((resource) =>
    toResource(
      resource,
      programTitles.get(resource.programSlug),
      moduleTitles.get(`${resource.programSlug}/${resource.moduleSlug}`),
    ),
  );
}

export function findProgram(
  programSlug: string,
  index: IndexData = defaultIndexData,
): Program | null {
  const program = index.programs.find((item) => item.slug === programSlug);
  if (!program) {
    return null;
  }

  const modules = index.modules
    .filter((mod) => mod.programSlug === program.slug)
    .map((mod) => toModule(mod, index, program.title));

  return toProgram(program, modules);
}

export function findModule(
  programSlug: string,
  moduleSlug: string,
  index: IndexData = defaultIndexData,
): Module | null {
  const program = index.programs.find((item) => item.slug === programSlug);
  if (!program) {
    return null;
  }

  const mod = index.modules.find(
    (item) => item.programSlug === program.slug && item.slug === moduleSlug,
  );
  if (!mod) {
    return null;
  }

  return toModule(mod, index, program.title);
}

export function findLesson(
  programSlug: string,
  moduleSlug: string,
  lessonSlug: string,
  index: IndexData = defaultIndexData,
): Lesson | null {
  const program = index.programs.find((item) => item.slug === programSlug);
  const mod = index.modules.find(
    (item) => item.programSlug === programSlug && item.slug === moduleSlug,
  );
  if (!program || !mod) {
    return null;
  }

  const lesson = index.lessons.find(
    (item) =>
      item.programSlug === programSlug &&
      item.moduleSlug === moduleSlug &&
      item.slug === lessonSlug,
  );
  if (!lesson) {
    return null;
  }

  return toLesson(lesson, program.title, mod.title);
}

export function findAssignment(
  programSlug: string,
  moduleSlug: string,
  assignmentSlug: string,
  index: IndexData = defaultIndexData,
): Assignment | null {
  const program = index.programs.find((item) => item.slug === programSlug);
  const mod = index.modules.find(
    (item) => item.programSlug === programSlug && item.slug === moduleSlug,
  );
  if (!program || !mod) {
    return null;
  }

  const assignment = index.assignments.find(
    (item) =>
      item.programSlug === programSlug &&
      item.moduleSlug === moduleSlug &&
      item.slug === assignmentSlug,
  );
  if (!assignment) {
    return null;
  }

  return toAssignment(assignment, program.title, mod.title);
}

export function findResource(
  programSlug: string,
  moduleSlug: string,
  resourceSlug: string,
  index: IndexData = defaultIndexData,
): Resource | null {
  const program = index.programs.find((item) => item.slug === programSlug);
  const mod = index.modules.find(
    (item) => item.programSlug === programSlug && item.slug === moduleSlug,
  );
  if (!program || !mod) {
    return null;
  }

  const resource = index.resources.find(
    (item) =>
      item.programSlug === programSlug &&
      item.moduleSlug === moduleSlug &&
      item.slug === resourceSlug,
  );
  if (!resource) {
    return null;
  }

  return toResource(resource, program.title, mod.title);
}

function findUniqueLegacyMatch<T extends { slug: string; githubPath: string }>(
  items: readonly T[],
  kind: EntityKind,
  requestedSlug: string,
): T | null {
  const legacyMatches = items.filter(
    (item) => deriveLegacySlug(kind, item.githubPath) === requestedSlug,
  );
  if (legacyMatches.length === 1) {
    return legacyMatches[0];
  }
  if (legacyMatches.length > 1) {
    return null;
  }

  const slugMatches = items.filter((item) => item.slug === requestedSlug);
  if (slugMatches.length === 1) {
    return slugMatches[0];
  }

  return null;
}

export type ProgramRouteResolution =
  | { kind: "match"; program: Program }
  | { kind: "redirect"; target: string; program: Program }
  | { kind: "not_found" };

export function resolveProgramRoute(
  programSlug: string,
  index: IndexData = defaultIndexData,
): ProgramRouteResolution {
  const canonical = findProgram(programSlug, index);
  if (canonical) {
    return { kind: "match", program: canonical };
  }

  const legacyMatch = findUniqueLegacyMatch(
    index.programs,
    "program",
    programSlug,
  );
  if (legacyMatch && legacyMatch.slug !== programSlug) {
    const program = findProgram(legacyMatch.slug, index);
    if (program) {
      return {
        kind: "redirect",
        target: getProgramPath(program.slug),
        program,
      };
    }
  }

  return { kind: "not_found" };
}

export function resolveLegacyModuleRedirect(
  legacySlug: string,
  index: IndexData = defaultIndexData,
): string | null {
  const matched = findUniqueLegacyMatch(index.modules, "module", legacySlug);
  if (!matched) {
    return null;
  }
  return getModulePath(matched.programSlug, matched.slug);
}

export function resolveLegacyLessonRedirect(
  legacySlug: string,
  index: IndexData = defaultIndexData,
): string | null {
  const matched = findUniqueLegacyMatch(index.lessons, "lesson", legacySlug);
  if (!matched) {
    return null;
  }
  return getLessonPath(matched.programSlug, matched.moduleSlug, matched.slug);
}

export function resolveLegacyAssignmentRedirect(
  legacySlug: string,
  index: IndexData = defaultIndexData,
): string | null {
  const matched = findUniqueLegacyMatch(
    index.assignments,
    "assignment",
    legacySlug,
  );
  if (!matched) {
    return null;
  }
  return getAssignmentPath(
    matched.programSlug,
    matched.moduleSlug,
    matched.slug,
  );
}

export function resolveLegacyResourceRedirect(
  legacySlug: string,
  index: IndexData = defaultIndexData,
): string | null {
  const matched = findUniqueLegacyMatch(
    index.resources,
    "resource",
    legacySlug,
  );
  if (!matched) {
    return null;
  }
  return getResourcePath(matched.programSlug, matched.moduleSlug, matched.slug);
}
