import { notFound } from "next/navigation";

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

  return <ModuleContent module={selectedModule} />;
}
