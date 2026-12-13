import { createStableId, shortHash, slugify } from "@/utils/slugify";
import type { GithubItem } from "@/scripts/types";
import type { Module } from "../types/module.type";

export function mapModule(
  item: Pick<GithubItem, "name" | "path">,
  programSlug: string,
  programTitle: string,
  resolvedSlug?: string,
): Module {
  const slug =
    resolvedSlug ??
    slugify(item.name, {
      fallback: `module-${shortHash(item.path, 8)}`,
    });

  return {
    id: createStableId("module", item.path),
    slug,
    title: item.name,
    description: "",
    githubPath: item.path,
    programSlug,
    programTitle,
    lessons: [],
    assignments: [],
    resources: [],
    createdAt: "",
    updatedAt: "",
  };
}
