import { listModules } from "@/lib/content-lookup";
import GithubService from "@/services/github.service";
import type { Module } from "../types/module.type";

export async function getModules(): Promise<Module[]> {
  return listModules();
}

export async function getModuleMarkdown(githubPath: string): Promise<string> {
  return GithubService.getMarkdown(`${githubPath}/README.md`);
}
