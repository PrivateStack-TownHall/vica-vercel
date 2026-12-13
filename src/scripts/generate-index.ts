import fs from "fs/promises";
import path from "path";

import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

import {
  buildIndexData,
  type RawModuleTree,
  type RawProgramTree,
} from "./index-builder";
import type { GithubItem } from "./types";

async function generate() {
  console.log("");
  console.log("========================================");
  console.log("🚀 VICA Index Generator");
  console.log("========================================");
  console.log("");

  const { default: GithubService } = await import("../services/github.service");

  console.log("📦 Fetching API...");

  const githubPrograms = (await GithubService.getPrograms()) as GithubItem[];
  const programFolders = githubPrograms.filter((item) => item.type === "dir");
  const programTrees: RawProgramTree[] = [];

  for (const programFolder of programFolders) {
    let githubModules: GithubItem[] = [];

    try {
      githubModules = (await GithubService.getModules(
        programFolder.name,
      )) as GithubItem[];
    } catch {
      githubModules = [];
    }

    const moduleFolders = githubModules.filter((item) => item.type === "dir");
    const moduleTrees: RawModuleTree[] = [];

    for (const moduleFolder of moduleFolders) {
      let lessons: RawModuleTree["lessons"] = [];
      let assignments: RawModuleTree["assignments"] = [];
      let resources: RawModuleTree["resources"] = [];

      try {
        const lessonFolders = (await GithubService.getLessons(
          programFolder.name,
          moduleFolder.name,
        )) as GithubItem[];

        lessons = lessonFolders
          .filter((item) => item.type === "dir")
          .map((item) => ({
            title: item.name,
            githubPath: item.path,
          }));
      } catch {}

      try {
        const assignmentFolders = (await GithubService.getAssignments(
          programFolder.name,
          moduleFolder.name,
        )) as GithubItem[];

        assignments = assignmentFolders
          .filter((item) => item.type === "dir")
          .map((item) => ({
            title: item.name,
            githubPath: item.path,
          }));
      } catch {}

      try {
        const resourceFiles = (await GithubService.getResources(
          programFolder.name,
          moduleFolder.name,
        )) as GithubItem[];

        resources = resourceFiles
          .filter((item) => item.type === "file")
          .map((item) => ({
            title: item.name,
            githubPath: item.path,
            downloadUrl: item.download_url ?? null,
          }));
      } catch {}

      moduleTrees.push({
        title: moduleFolder.name,
        githubPath: moduleFolder.path,
        lessons,
        assignments,
        resources,
      });
    }

    programTrees.push({
      title: programFolder.name,
      githubPath: programFolder.path,
      modules: moduleTrees,
    });
  }

  const output = buildIndexData(programTrees);
  const outputDir = path.join(process.cwd(), "src", "data");

  await fs.mkdir(outputDir, {
    recursive: true,
  });

  await fs.writeFile(
    path.join(outputDir, "index.json"),
    `${JSON.stringify(output, null, 2)}\n`,
  );

  console.log("✅ index.json generated");

  console.table({
    Programs: output.programs.length,
    Modules: output.modules.length,
    Lessons: output.lessons.length,
    Assignments: output.assignments.length,
    Resources: output.resources.length,
  });
}

generate().catch((error) => {
  console.error("❌ Failed to generate index.json");
  console.error(error);
  process.exit(1);
});
