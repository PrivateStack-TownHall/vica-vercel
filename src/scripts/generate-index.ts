import fs from "fs/promises";
import path from "path";

import axios from "axios";
import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

import { getGithubToken } from "@/lib/github-auth";
import {
  buildIndexData,
  type RawModuleTree,
  type RawProgramTree,
} from "./index-builder";

interface GitTreeEntry {
  path: string;
  type: "tree" | "blob" | "commit";
}

interface GitTreeResponse {
  truncated?: boolean;
  tree?: GitTreeEntry[];
}

function encodeGithubPath(filePath: string): string {
  return filePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function compareByPath(a: { githubPath: string }, b: { githubPath: string }): number {
  if (a.githubPath < b.githubPath) return -1;
  if (a.githubPath > b.githubPath) return 1;
  return 0;
}

async function fetchRepoTree(
  owner: string,
  repo: string,
  branch: string,
): Promise<GitTreeEntry[]> {
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}`;
  const token = getGithubToken();

  const requestTree = async (useAuth: boolean) => {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    if (useAuth && token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await axios.get<GitTreeResponse>(url, {
      params: { recursive: "1" },
      headers,
      timeout: 30000,
    });
    return response.data;
  };

  let payload: GitTreeResponse;
  try {
    payload = await requestTree(Boolean(token));
  } catch (error: unknown) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (status === 401 && token) {
      console.warn(
        "⚠️ GitHub token rejected (401); retrying unauthenticated for public repo...",
      );
      payload = await requestTree(false);
    } else {
      throw error;
    }
  }

  if (payload.truncated) {
    throw new Error(
      "GitHub tree response was truncated; refusing to write incomplete snapshot",
    );
  }

  return Array.isArray(payload.tree) ? payload.tree : [];
}

async function generate() {
  const owner = process.env.NEXT_PUBLIC_GITHUB_OWNER;
  const repo = process.env.NEXT_PUBLIC_GITHUB_REPO;
  const branch = process.env.NEXT_PUBLIC_GITHUB_BRANCH || "master";

  if (!owner || !repo) {
    throw new Error(
      "Missing NEXT_PUBLIC_GITHUB_OWNER or NEXT_PUBLIC_GITHUB_REPO in .env.local",
    );
  }

  console.log("");
  console.log("========================================");
  console.log("🚀 VICA Index Generator");
  console.log("========================================");
  console.log("");
  console.log(`📦 Fetching repository tree for ${owner}/${repo}@${branch}...`);

  const tree = await fetchRepoTree(owner, repo, branch);

  const programMap = new Map<string, RawProgramTree>();
  const moduleMap = new Map<string, RawModuleTree>();

  // Pass 1: top-level program directories
  for (const entry of tree) {
    if (entry.type !== "tree") continue;
    const segments = entry.path.split("/");
    if (segments.length !== 1 || segments[0].startsWith(".")) continue;

    programMap.set(entry.path, {
      title: segments[0],
      githubPath: entry.path,
      modules: [],
    });
  }

  // Pass 2: module directories inside programs
  for (const entry of tree) {
    if (entry.type !== "tree") continue;
    const segments = entry.path.split("/");
    if (segments.length !== 2) continue;

    const [programName, moduleName] = segments;
    const program = programMap.get(programName);
    if (!program || moduleName.startsWith(".")) continue;

    const moduleTree: RawModuleTree = {
      title: moduleName,
      githubPath: entry.path,
      lessons: [],
      assignments: [],
      resources: [],
    };
    program.modules.push(moduleTree);
    moduleMap.set(entry.path, moduleTree);
  }

  // Pass 3: lessons, assignments, and resources inside modules
  for (const entry of tree) {
    const segments = entry.path.split("/");
    if (segments.length < 4) continue;

    const [programName, moduleName, section] = segments;
    const moduleTree = moduleMap.get(`${programName}/${moduleName}`);
    if (!moduleTree) continue;

    const itemName = segments[segments.length - 1];
    if (itemName.startsWith(".")) continue;

    if (segments.length === 4 && section === "lessons" && entry.type === "tree") {
      moduleTree.lessons.push({
        title: itemName,
        githubPath: entry.path,
      });
    } else if (
      segments.length === 4 &&
      section === "assignments" &&
      entry.type === "tree"
    ) {
      moduleTree.assignments.push({
        title: itemName,
        githubPath: entry.path,
      });
    } else if (section === "resources" && entry.type === "blob") {
      moduleTree.resources.push({
        title: itemName,
        githubPath: entry.path,
        downloadUrl: `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodeGithubPath(entry.path)}`,
      });
    }
  }

  const programTrees = [...programMap.values()].sort(compareByPath);
  for (const programTree of programTrees) {
    programTree.modules.sort(compareByPath);
    for (const moduleTree of programTree.modules) {
      moduleTree.lessons.sort(compareByPath);
      moduleTree.assignments.sort(compareByPath);
      moduleTree.resources.sort(compareByPath);
    }
  }

  if (programTrees.length === 0) {
    throw new Error(
      "Refusing to write empty snapshot: no programs returned from GitHub",
    );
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

generate().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error("❌ Failed to generate index.json:", message);
  process.exit(1);
});
