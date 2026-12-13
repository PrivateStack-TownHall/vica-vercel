import { notFound, permanentRedirect } from "next/navigation";

import { resolveProgramRoute } from "@/lib/content-lookup";

import ProgramContent from "./ProgramContent";

interface ProgramDetailPageProps {
  params: Promise<{
    programSlug: string;
  }>;
}

export default async function ProgramDetailPage({
  params,
}: ProgramDetailPageProps) {
  const { programSlug } = await params;

  const resolution = resolveProgramRoute(programSlug);

  if (resolution.kind === "redirect") {
    permanentRedirect(resolution.target);
  }

  if (resolution.kind === "not_found") {
    notFound();
  }

  return <ProgramContent program={resolution.program} />;
}
