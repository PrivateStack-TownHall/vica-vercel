import { notFound, permanentRedirect } from "next/navigation";

import { resolveLegacyLessonRedirect } from "@/lib/content-lookup";

interface LegacyLessonPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function LegacyLessonPage({
  params,
}: LegacyLessonPageProps) {
  const { slug } = await params;

  const target = resolveLegacyLessonRedirect(slug);

  if (!target) {
    notFound();
  }

  permanentRedirect(target);
}
