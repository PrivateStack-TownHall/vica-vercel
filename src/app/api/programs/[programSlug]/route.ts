import { NextRequest, NextResponse } from "next/server";

import { serializeProgramDetail } from "@/lib/api-serializers";
import { resolveProgramRoute } from "@/lib/content-lookup";

interface RouteContext {
  params: Promise<{
    programSlug: string;
  }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { programSlug } = await context.params;
  const resolution = resolveProgramRoute(programSlug);

  if (resolution.kind === "redirect") {
    const url = request.nextUrl.clone();
    url.pathname = `/api${resolution.target}`;
    return NextResponse.redirect(url, 308);
  }

  if (resolution.kind === "not_found") {
    return Response.json({ message: "Program not found" }, { status: 404 });
  }

  return Response.json({
    data: serializeProgramDetail(resolution.program),
  });
}
