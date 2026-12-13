import { listLessons } from "@/lib/content-lookup";
import GithubService from "@/services/github.service";
import type { Lesson } from "../types/lesson.type";

export async function getLessons(): Promise<Lesson[]> {
  return listLessons();
}

export async function getLessonMarkdown(githubPath: string) {
  return GithubService.getMarkdown(`${githubPath}/README.md`);
}
