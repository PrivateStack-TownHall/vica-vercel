import { NextRequest } from "next/server";

import { serializeAssignment } from "@/lib/api-serializers";
import { listAssignments } from "@/lib/content-lookup";

export async function GET(request: NextRequest) {
  const programSlug = request.nextUrl.searchParams.get("programSlug");
  const moduleSlug = request.nextUrl.searchParams.get("moduleSlug");

  const assignments = listAssignments()
    .filter(
      (assignment) =>
        (!programSlug || assignment.programSlug === programSlug) &&
        (!moduleSlug || assignment.moduleSlug === moduleSlug),
    )
    .map((assignment) => serializeAssignment(assignment));

  return Response.json({
    total: assignments.length,
    data: assignments,
  });
}
