import { NextRequest } from "next/server";

import { serializeModuleSummary } from "@/lib/api-serializers";
import { listModules } from "@/lib/content-lookup";

export async function GET(request: NextRequest) {
  const programSlug = request.nextUrl.searchParams.get("programSlug");

  const modules = listModules()
    .filter((mod) => !programSlug || mod.programSlug === programSlug)
    .map(serializeModuleSummary);

  return Response.json({
    total: modules.length,
    data: modules,
  });
}
