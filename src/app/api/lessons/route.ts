import { NextRequest } from "next/server";

import { serializeLesson } from "@/lib/api-serializers";
import { listLessons } from "@/lib/content-lookup";

export async function GET(request: NextRequest) {
  const programSlug = request.nextUrl.searchParams.get("programSlug");
  const moduleSlug = request.nextUrl.searchParams.get("moduleSlug");

  const lessons = listLessons()
    .filter(
      (lesson) =>
        (!programSlug || lesson.programSlug === programSlug) &&
        (!moduleSlug || lesson.moduleSlug === moduleSlug),
    )
    .map((lesson) => serializeLesson(lesson));

  return Response.json({
    total: lessons.length,
    data: lessons,
  });
}
