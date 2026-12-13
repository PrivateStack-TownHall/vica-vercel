import {
  createStableId,
  slugifyResourcePath,
} from "@/utils/slugify";
import type { GithubItem } from "@/scripts/types";
import type { Resource, ResourceType } from "../types/resource.type";

export interface ResourceParentContext {
  programSlug: string;
  moduleSlug: string;
  moduleGithubPath?: string;
  programTitle?: string;
  moduleTitle?: string;
}

export function mapResource(
  item: Pick<GithubItem, "name" | "path" | "size" | "download_url">,
  context: ResourceParentContext,
  resolvedSlug?: string,
): Resource {
  const extension = item.name.split(".").pop()?.toLowerCase() || "pdf";
  const slug =
    resolvedSlug ??
    slugifyResourcePath(item.path, context.moduleGithubPath);

  return {
    id: createStableId("resource", item.path),
    slug,
    title: item.name,
    description: "",
    type: extension as ResourceType,
    size: item.size ? `${(item.size / 1024).toFixed(2)} KB` : "0 KB",
    programSlug: context.programSlug,
    moduleSlug: context.moduleSlug,
    programTitle: context.programTitle,
    moduleTitle: context.moduleTitle,
    githubPath: item.path,
    downloadUrl: item.download_url ?? undefined,
    createdAt: "",
    updatedAt: "",
  };
}
