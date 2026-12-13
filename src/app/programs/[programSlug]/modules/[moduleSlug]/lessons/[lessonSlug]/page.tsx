import { notFound } from "next/navigation";

import { getLessonMarkdown } from "@/features/lessons/api/lesson.api";
import { findLesson } from "@/lib/content-lookup";

import LessonContent from "./LessonContent";

interface LessonPageProps {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
    lessonSlug: string;
  }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { programSlug, moduleSlug, lessonSlug } = await params;

  const lesson = findLesson(programSlug, moduleSlug, lessonSlug);

  if (!lesson) {
    notFound();
  }

  let markdown = "";

  try {
    markdown = await getLessonMarkdown(lesson.githubPath);
  } catch (error) {
    console.error(
      `Failed to fetch markdown for lesson "${lesson.githubPath}":`,
      error,
    );
    markdown =
      "Konten pelajaran ini sedang tidak dapat dimuat. Silakan coba lagi nanti.";
  }

  return <LessonContent lesson={lesson} markdown={markdown} />;
}
