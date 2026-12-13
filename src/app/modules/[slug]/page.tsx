import { notFound, permanentRedirect } from "next/navigation";

import { resolveLegacyModuleRedirect } from "@/lib/content-lookup";

interface LegacyModulePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function LegacyModulePage({
  params,
}: LegacyModulePageProps) {
  const { slug } = await params;

  const target = resolveLegacyModuleRedirect(slug);

  if (!target) {
    notFound();
  }

  permanentRedirect(target);
}
