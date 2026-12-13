import { createStableId, shortHash, slugify } from "@/utils/slugify";
import type { GithubItem } from "@/scripts/types";
import type { Assignment } from "../types/assignment.type";

export interface AssignmentParentContext {
  programSlug: string;
  moduleSlug: string;
  programTitle?: string;
  moduleTitle?: string;
}

export function mapAssignment(
  item: Pick<GithubItem, "name" | "path">,
  context: AssignmentParentContext,
  resolvedSlug?: string,
): Assignment {
  const slug =
    resolvedSlug ??
    slugify(item.name, {
      fallback: `assignment-${shortHash(item.path, 8)}`,
    });

  return {
    id: createStableId("assignment", item.path),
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
