import GithubService from "@/services/github.service";

export async function getModuleMarkdown(githubPath: string): Promise<string> {
  return GithubService.getMarkdown(`${githubPath}/README.md`);
}
