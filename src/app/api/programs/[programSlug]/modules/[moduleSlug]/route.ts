import { serializeModuleDetail } from "@/lib/api-serializers";
import { findModule } from "@/lib/content-lookup";

interface RouteContext {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
  }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { programSlug, moduleSlug } = await context.params;
  const mod = findModule(programSlug, moduleSlug);

  if (!mod) {
    return Response.json({ message: "Module not found" }, { status: 404 });
  }

  return Response.json({
    data: serializeModuleDetail(mod),
  });
}
