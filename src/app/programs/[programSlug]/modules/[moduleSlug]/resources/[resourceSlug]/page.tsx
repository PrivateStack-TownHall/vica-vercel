import { notFound } from "next/navigation";

import { findResource } from "@/lib/content-lookup";

import ResourceContent from "./ResourceContent";

interface ResourceDetailPageProps {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
    resourceSlug: string;
  }>;
}

export default async function ResourceDetailPage({
  params,
}: ResourceDetailPageProps) {
  const { programSlug, moduleSlug, resourceSlug } = await params;

  const resource = findResource(programSlug, moduleSlug, resourceSlug);

  if (!resource) {
    notFound();
  }

  return <ResourceContent resource={resource} />;
}
