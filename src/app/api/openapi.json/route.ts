import { getOpenApiSpec } from "@/lib/openapi";

export async function GET() {
  return Response.json(getOpenApiSpec(), {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
