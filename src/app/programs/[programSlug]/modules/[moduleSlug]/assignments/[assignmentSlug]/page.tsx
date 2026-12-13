import { notFound } from "next/navigation";

import { getAssignmentMarkdown } from "@/features/assignments/api/assignment.api";
import { findAssignment } from "@/lib/content-lookup";

import AssignmentContent from "./AssignmentContent";

interface AssignmentPageProps {
  params: Promise<{
    programSlug: string;
    moduleSlug: string;
    assignmentSlug: string;
  }>;
}

export default async function AssignmentPage({ params }: AssignmentPageProps) {
  const { programSlug, moduleSlug, assignmentSlug } = await params;

  const assignment = findAssignment(programSlug, moduleSlug, assignmentSlug);

  if (!assignment) {
    notFound();
  }

  let markdown = "";

  try {
    markdown = await getAssignmentMarkdown(assignment.githubPath);
  } catch (error) {
    console.error(
      `Failed to fetch markdown for assignment "${assignment.githubPath}":`,
      error,
    );
    markdown =
      "Konten tugas ini sedang tidak dapat dimuat. Silakan coba lagi nanti.";
  }

  return <AssignmentContent assignment={assignment} markdown={markdown} />;
}
