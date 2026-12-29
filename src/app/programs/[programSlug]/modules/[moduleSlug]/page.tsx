import { notFound } from "next/navigation";

import { getModuleMarkdown } from "@/features/modules/api/module.api";
import { findModule } from "@/lib/content-lookup";

import ModuleContent from "./ModuleContent";

interface ModuleDetailPageProps {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
  }>;
}

export default async function ModuleDetailPage({
  params,
}: ModuleDetailPageProps) {
  const { programSlug, moduleSlug } = await params;

  const selectedModule = findModule(programSlug, moduleSlug);

  if (!selectedModule) {
    notFound();
  }

  const hasChildItems =
    (selectedModule.lessons?.length ?? 0) +
      (selectedModule.assignments?.length ?? 0) +
      (selectedModule.resources?.length ?? 0) >
    0;

  let markdown: string | undefined;

  if (!hasChildItems) {
    try {
      markdown = await getModuleMarkdown(selectedModule.githubPath);
    } catch (error) {
      console.error(
        `Failed to fetch markdown for module "${selectedModule.githubPath}":`,
        error,
      );
      markdown = undefined;
    }
  }

  return <ModuleContent module={selectedModule} markdown={markdown} />;
}
