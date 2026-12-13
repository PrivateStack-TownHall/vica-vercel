import { notFound, permanentRedirect } from "next/navigation";

import { resolveLegacyAssignmentRedirect } from "@/lib/content-lookup";

interface LegacyAssignmentPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function LegacyAssignmentPage({
  params,
}: LegacyAssignmentPageProps) {
  const { slug } = await params;

  const target = resolveLegacyAssignmentRedirect(slug);

  if (!target) {
    notFound();
  }

  permanentRedirect(target);
}
