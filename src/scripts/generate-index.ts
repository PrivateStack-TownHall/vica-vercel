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
  isPlaceholderResourcePath,
  parseOrderedChildNamesFromIndexMarkdown,
  sortChildrenByIndexOrder,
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

async function walkLocalTree(rootDir: string, currentRel = ""): Promise<GitTreeEntry[]> {
  const fullDir = currentRel ? path.join(rootDir, currentRel) : rootDir;
  const dirEntries = await fs.readdir(fullDir, { withFileTypes: true });
  const results: GitTreeEntry[] = [];

  for (const dirent of dirEntries) {
    if (dirent.name.startsWith(".")) continue;
    const relPosix = currentRel
      ? `${currentRel}/${dirent.name}`
      : dirent.name;

    if (dirent.isDirectory()) {
      results.push({ path: relPosix, type: "tree" });
      const nested = await walkLocalTree(rootDir, relPosix);
      results.push(...nested);
    } else if (dirent.isFile()) {
      results.push({ path: relPosix, type: "blob" });
    }
  }

  return results;
}

async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const runners = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (cursor < items.length) {
        const index = cursor;
        cursor += 1;
        results[index] = await worker(items[index]);
      }
    },
  );

  await Promise.all(runners);
  return results;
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

async function readSectionIndexMarkdown(
  repoPath: string,
  options: {
    localSyllabusPath?: string;
    owner: string;
    repo: string;
    branch: string;
  },
): Promise<string | null> {
  if (options.localSyllabusPath) {
    try {
      const fullPath = path.join(
        options.localSyllabusPath,
        ...repoPath.split("/"),
      );
      return await fs.readFile(fullPath, "utf8");
    } catch {
      return null;
    }
  }

  const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(options.owner)}/${encodeURIComponent(options.repo)}/${encodeURIComponent(options.branch)}/${encodeGithubPath(repoPath)}`;
  const token = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await axios.get<string>(rawUrl, {
      headers,
      responseType: "text",
      timeout: 20000,
    });
    return typeof response.data === "string" ? response.data : null;
  } catch {
    return null;
  }
}

async function generate() {
  const owner = process.env.NEXT_PUBLIC_GITHUB_OWNER;
  const repo = process.env.NEXT_PUBLIC_GITHUB_REPO;
  const branch = process.env.NEXT_PUBLIC_GITHUB_BRANCH || "master";
  const localSyllabusPath = process.env.SYLLABUS_LOCAL_PATH?.trim();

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

  const tree = localSyllabusPath
    ? (console.log(`📂 Reading local syllabus tree from ${localSyllabusPath}...`),
      await walkLocalTree(localSyllabusPath))
    : (console.log(`📦 Fetching repository tree for ${owner}/${repo}@${branch}...`),
      await fetchRepoTree(owner, repo, branch));

  const blobPaths = new Set(
    tree.filter((entry) => entry.type === "blob").map((entry) => entry.path),
  );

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

  // Pass 3: lessons, assignments, and non-placeholder resources inside modules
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
    } else if (
      section === "resources" &&
      entry.type === "blob" &&
      !isPlaceholderResourcePath(entry.path)
    ) {
      moduleTree.resources.push({
        title: itemName,
        githubPath: entry.path,
        downloadUrl: `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodeGithubPath(entry.path)}`,
      });
    }
  }

  // Pass 4: sort lessons & assignments according to section README.md curriculum order
  const allModules = [...moduleMap.values()];
  await mapWithConcurrency(allModules, 8, async (moduleTree) => {
    const lessonsReadmePath = `${moduleTree.githubPath}/lessons/README.md`;
    if (moduleTree.lessons.length > 1 && blobPaths.has(lessonsReadmePath)) {
      const md = await readSectionIndexMarkdown(lessonsReadmePath, {
        localSyllabusPath,
        owner,
        repo,
        branch,
      });
      const ordered = md ? parseOrderedChildNamesFromIndexMarkdown(md) : [];
      moduleTree.lessons = sortChildrenByIndexOrder(moduleTree.lessons, ordered);
    } else {
      moduleTree.lessons.sort(compareByPath);
    }

    const assignmentsReadmePath = `${moduleTree.githubPath}/assignments/README.md`;
    if (
      moduleTree.assignments.length > 1 &&
      blobPaths.has(assignmentsReadmePath)
    ) {
      const md = await readSectionIndexMarkdown(assignmentsReadmePath, {
        localSyllabusPath,
        owner,
        repo,
        branch,
      });
      const ordered = md ? parseOrderedChildNamesFromIndexMarkdown(md) : [];
      moduleTree.assignments = sortChildrenByIndexOrder(
        moduleTree.assignments,
        ordered,
      );
    } else {
      moduleTree.assignments.sort(compareByPath);
    }

    moduleTree.resources.sort(compareByPath);
  });

  const programTrees = [...programMap.values()].sort(compareByPath);
  await mapWithConcurrency(programTrees, 4, async (programTree) => {
    const programReadmePath = `${programTree.githubPath}/README.md`;
    if (programTree.modules.length > 1 && blobPaths.has(programReadmePath)) {
      const md = await readSectionIndexMarkdown(programReadmePath, {
        localSyllabusPath,
        owner,
        repo,
        branch,
      });
      const ordered = md ? parseOrderedChildNamesFromIndexMarkdown(md) : [];
      programTree.modules = sortChildrenByIndexOrder(
        programTree.modules,
        ordered,
      );
    } else {
      programTree.modules.sort(compareByPath);
    }
  });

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
