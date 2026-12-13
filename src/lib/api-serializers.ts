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
import type { Resource } from "@/features/resources/types/resource.type";

export function serializeProgramSummary(program: Program) {
  return {
    id: program.id,
    slug: program.slug,
    title: program.title,
    githubPath: program.githubPath,
    url: getProgramPath(program.slug),
    moduleCount: program.modules?.length ?? 0,
  };
}

export function serializeModuleSummary(mod: Module) {
  return {
    id: mod.id,
    slug: mod.slug,
    title: mod.title,
    programSlug: mod.programSlug,
    programTitle: mod.programTitle ?? null,
    githubPath: mod.githubPath,
    url: getModulePath(mod.programSlug, mod.slug),
    lessonCount: mod.lessons?.length ?? 0,
    assignmentCount: mod.assignments?.length ?? 0,
    resourceCount: mod.resources?.length ?? 0,
  };
}

export function serializeLesson(lesson: Lesson, markdown?: string | null) {
  return {
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    programSlug: lesson.programSlug,
    moduleSlug: lesson.moduleSlug,
    programTitle: lesson.programTitle ?? null,
    moduleTitle: lesson.moduleTitle ?? null,
    githubPath: lesson.githubPath,
    url: getLessonPath(lesson.programSlug, lesson.moduleSlug, lesson.slug),
    ...(markdown !== undefined ? { markdown } : {}),
  };
}

export function serializeAssignment(
  assignment: Assignment,
  markdown?: string | null,
) {
  return {
    id: assignment.id,
    slug: assignment.slug,
    title: assignment.title,
    programSlug: assignment.programSlug,
    moduleSlug: assignment.moduleSlug,
    programTitle: assignment.programTitle ?? null,
    moduleTitle: assignment.moduleTitle ?? null,
    githubPath: assignment.githubPath,
    url: getAssignmentPath(
      assignment.programSlug,
      assignment.moduleSlug,
      assignment.slug,
    ),
    ...(markdown !== undefined ? { markdown } : {}),
  };
}

export function serializeResource(resource: Resource) {
  return {
    id: resource.id,
    slug: resource.slug,
    title: resource.title,
    type: resource.type,
    size: resource.size,
    programSlug: resource.programSlug,
    moduleSlug: resource.moduleSlug,
    programTitle: resource.programTitle ?? null,
    moduleTitle: resource.moduleTitle ?? null,
    githubPath: resource.githubPath,
    downloadUrl: resource.downloadUrl ?? null,
    url: getResourcePath(
      resource.programSlug,
      resource.moduleSlug,
      resource.slug,
    ),
  };
}

export function serializeProgramDetail(program: Program) {
  return {
    ...serializeProgramSummary(program),
    modules: (program.modules ?? []).map(serializeModuleSummary),
  };
}

export function serializeModuleDetail(mod: Module) {
  return {
    ...serializeModuleSummary(mod),
    lessons: (mod.lessons ?? []).map((lesson) => serializeLesson(lesson)),
    assignments: (mod.assignments ?? []).map((assignment) =>
      serializeAssignment(assignment),
    ),
    resources: (mod.resources ?? []).map(serializeResource),
  };
}
