import { createStableId, shortHash, slugify } from "@/utils/slugify";
import type { GithubItem } from "@/scripts/types";
import type { Program } from "../types/program.type";

export function mapProgram(
  item: Pick<GithubItem, "name" | "path">,
  resolvedSlug?: string,
): Program {
  const slug =
    resolvedSlug ??
    slugify(item.name, {
      fallback: `program-${shortHash(item.path, 8)}`,
    });

  return {
    id: createStableId("program", item.path),
    slug,
    title: item.name,
    githubPath: item.path,
    description: "",
    level: "",
    modules: [],
    createdAt: "",
    updatedAt: "",
  };
}
