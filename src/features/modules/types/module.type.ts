import type { Assignment } from "@/features/assignments/types/assignment.type";
import type { Lesson } from "@/features/lessons/types/lesson.type";
import type { Resource } from "@/features/resources/types/resource.type";

export interface Module {
  id: string;
  slug: string;

  title: string;

  githubPath: string;

  programSlug: string;

  description?: string;
  programTitle?: string;

  lessons?: Lesson[];
  assignments?: Assignment[];
  resources?: Resource[];

  createdAt?: string;
  updatedAt?: string;
}
