import { serializeResource } from "@/lib/api-serializers";
import { findResource } from "@/lib/content-lookup";

interface RouteContext {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
    resourceSlug: string;
  }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { programSlug, moduleSlug, resourceSlug } = await context.params;
  const resource = findResource(programSlug, moduleSlug, resourceSlug);

  if (!resource) {
    return Response.json({ message: "Resource not found" }, { status: 404 });
  }

  return Response.json({
    data: serializeResource(resource),
  });
}
