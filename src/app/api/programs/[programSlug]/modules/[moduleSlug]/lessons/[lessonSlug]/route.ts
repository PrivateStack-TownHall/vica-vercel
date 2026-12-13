import { NextRequest } from "next/server";

import { getLessonMarkdown } from "@/features/lessons/api/lesson.api";
import { serializeLesson } from "@/lib/api-serializers";
import { findLesson } from "@/lib/content-lookup";

interface RouteContext {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
    lessonSlug: string;
  }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { programSlug, moduleSlug, lessonSlug } = await context.params;
  const lesson = findLesson(programSlug, moduleSlug, lessonSlug);

  if (!lesson) {
    return Response.json({ message: "Lesson not found" }, { status: 404 });
  }

  const includeMarkdown =
    request.nextUrl.searchParams.get("includeMarkdown") === "true";

  let markdown: string | null | undefined = undefined;
  if (includeMarkdown) {
    try {
      markdown = await getLessonMarkdown(lesson.githubPath);
    } catch {
      markdown = null;
    }
  }

  return Response.json({
    data: serializeLesson(lesson, markdown),
  });
}
