import { serializeProgramSummary } from "@/lib/api-serializers";
import { listPrograms } from "@/lib/content-lookup";

export async function GET() {
  const programs = listPrograms().map(serializeProgramSummary);
  return Response.json({
    total: programs.length,
    data: programs,
  });
}
