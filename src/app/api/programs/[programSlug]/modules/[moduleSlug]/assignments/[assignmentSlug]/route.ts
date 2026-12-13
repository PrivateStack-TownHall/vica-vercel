import { NextRequest } from "next/server";

import { getAssignmentMarkdown } from "@/features/assignments/api/assignment.api";
import { serializeAssignment } from "@/lib/api-serializers";
import { findAssignment } from "@/lib/content-lookup";

interface RouteContext {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
    assignmentSlug: string;
  }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { programSlug, moduleSlug, assignmentSlug } = await context.params;
  const assignment = findAssignment(programSlug, moduleSlug, assignmentSlug);

  if (!assignment) {
    return Response.json({ message: "Assignment not found" }, { status: 404 });
  }

  const includeMarkdown =
    request.nextUrl.searchParams.get("includeMarkdown") === "true";

  let markdown: string | null | undefined = undefined;
  if (includeMarkdown) {
    try {
      markdown = await getAssignmentMarkdown(assignment.githubPath);
    } catch {
      markdown = null;
    }
  }

  return Response.json({
    data: serializeAssignment(assignment, markdown),
  });
}
