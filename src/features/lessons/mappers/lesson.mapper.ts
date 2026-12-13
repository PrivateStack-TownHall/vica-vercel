import { createStableId, shortHash, slugify } from "@/utils/slugify";
import type { GithubItem } from "@/scripts/types";
import type { Lesson } from "../types/lesson.type";

export interface LessonParentContext {
  programSlug: string;
  moduleSlug: string;
  programTitle?: string;
  moduleTitle?: string;
}

export function mapLesson(
  item: Pick<GithubItem, "name" | "path">,
  context: LessonParentContext,
  resolvedSlug?: string,
): Lesson {
  const slug =
    resolvedSlug ??
    slugify(item.name, {
      fallback: `lesson-${shortHash(item.path, 8)}`,
    });

  return {
    id: createStableId("lesson", item.path),
    slug,
    title: item.name,
    githubPath: item.path,
    programSlug: context.programSlug,
    moduleSlug: context.moduleSlug,
    programTitle: context.programTitle ?? "",
    moduleTitle: context.moduleTitle ?? "",
    description: "",
    createdAt: "",
    updatedAt: "",
  };
}
