export const ROUTES = {
  HOME: "/",
  PROGRAMS: "/programs",
  MODULES: "/modules",
  LESSONS: "/lessons",
  ASSIGNMENTS: "/assignments",
  RESOURCES: "/resources",
  SUPPORT: "/support",
} as const;

export function getProgramPath(programSlug: string): string {
  return `${ROUTES.PROGRAMS}/${encodeURIComponent(programSlug)}`;
}

export function getModulePath(programSlug: string, moduleSlug: string): string {
  return `${getProgramPath(programSlug)}/modules/${encodeURIComponent(moduleSlug)}`;
}

export function getLessonPath(
  programSlug: string,
  moduleSlug: string,
  lessonSlug: string,
): string {
  return `${getModulePath(programSlug, moduleSlug)}/lessons/${encodeURIComponent(lessonSlug)}`;
}

export function getAssignmentPath(
  programSlug: string,
  moduleSlug: string,
  assignmentSlug: string,
): string {
  return `${getModulePath(programSlug, moduleSlug)}/assignments/${encodeURIComponent(assignmentSlug)}`;
}

export function getResourcePath(
  programSlug: string,
  moduleSlug: string,
  resourceSlug: string,
): string {
  return `${getModulePath(programSlug, moduleSlug)}/resources/${encodeURIComponent(resourceSlug)}`;
}
