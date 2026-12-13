import { NextRequest } from "next/server";

import { serializeResource } from "@/lib/api-serializers";
import { listResources } from "@/lib/content-lookup";

export async function GET(request: NextRequest) {
  const programSlug = request.nextUrl.searchParams.get("programSlug");
  const moduleSlug = request.nextUrl.searchParams.get("moduleSlug");

  const resources = listResources()
    .filter(
      (resource) =>
        (!programSlug || resource.programSlug === programSlug) &&
        (!moduleSlug || resource.moduleSlug === moduleSlug),
    )
    .map(serializeResource);

  return Response.json({
    total: resources.length,
    data: resources,
  });
}
