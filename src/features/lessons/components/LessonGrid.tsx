"use client";

import { memo } from "react";

import { getLessonPath } from "@/constants/routes";

import { Lesson } from "../types/lesson.type";

import LessonCard from "./LessonCard";

interface LessonGridProps {
  lessons: Lesson[];
}

function LessonGrid({ lessons }: LessonGridProps) {
  return (
    <div
      className="
        grid
        gap-4
        grid-cols-2
        md:grid-cols-4
        xl:grid-cols-6
      "
    >
      {lessons.map((lesson) => (
        <LessonCard
          key={lesson.id}
          title={lesson.title}
          description={lesson.description ?? ""}
          program={lesson.programSlug}
          module={lesson.moduleSlug}
          createdAt={lesson.createdAt ?? ""}
          href={getLessonPath(
            lesson.programSlug,
            lesson.moduleSlug,
            lesson.slug,
          )}
        />
      ))}
    </div>
  );
}

export default memo(LessonGrid);
