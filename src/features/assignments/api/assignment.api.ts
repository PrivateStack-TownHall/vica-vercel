import { listAssignments } from "@/lib/content-lookup";
import GithubService from "@/services/github.service";
import type { Assignment } from "../types/assignment.type";

export async function getAssignments(): Promise<Assignment[]> {
  return listAssignments();
}

export async function getAssignmentMarkdown(githubPath: string) {
  return GithubService.getMarkdown(`${githubPath}/README.md`);
}
