import GithubService from "@/services/github.service";

export async function getAssignmentMarkdown(
  githubPath: string,
): Promise<string> {
  return GithubService.getMarkdown(`${githubPath}/README.md`);
}
