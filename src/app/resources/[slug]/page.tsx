import { notFound, permanentRedirect } from "next/navigation";

import { resolveLegacyResourceRedirect } from "@/lib/content-lookup";

interface LegacyResourcePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function LegacyResourcePage({
  params,
}: LegacyResourcePageProps) {
  const { slug } = await params;

  const target = resolveLegacyResourceRedirect(slug);

  if (!target) {
    notFound();
  }

  permanentRedirect(target);
}
