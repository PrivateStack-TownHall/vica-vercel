import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseMarkdownSegments } from "@/lib/markdown-details";
import { resolveSyllabusMarkdownUrl } from "@/lib/markdown-links";
import {
  buildIndexData,
  isPlaceholderResourcePath,
  parseOrderedChildNamesFromIndexMarkdown,
  sortChildrenByIndexOrder,
} from "@/scripts/index-builder";

describe("Syllabus index helpers (placeholder filter & curriculum ordering)", () => {
  it("identifies placeholder resources/README.md while keeping real assets", () => {
    assert.equal(
      isPlaceholderResourcePath(
        "1 - JavaScript/JS-00 - Git dan GitHub/resources/README.md",
      ),
      true,
    );
    assert.equal(
      isPlaceholderResourcePath(
        "1 - JavaScript/JS-00 - Git dan GitHub/resources/git-cheatsheet.pdf",
      ),
      false,
    );
    assert.equal(
      isPlaceholderResourcePath(
        "1 - JavaScript/JS-00 - Git dan GitHub/resources/guides/notes.md",
      ),
      false,
    );
  });

  it("parses curriculum order from section README.md and sorts children deterministically", () => {
    const readme = [
      "# Assignments - JS-00 - Git dan GitHub",
      "",
      "## Daftar Assignment",
      "- [Assignment 1 - Inisialisasi Repository (Easy)](./Inisialisasi%20Repository/README.md)",
      "- [Assignment 2 - Staging dan Commit Pertama (Easy)](./Staging%20dan%20Commit%20Pertama/README.md)",
      "- [Assignment 6 - Branching (Medium)](./Branching/README.md)",
      "",
      "[← Kembali ke JS-00 - Git dan GitHub](../README.md)",
    ].join("\n");

    const ordered = parseOrderedChildNamesFromIndexMarkdown(readme);
    assert.deepEqual(ordered, [
      "Inisialisasi Repository",
      "Staging dan Commit Pertama",
      "Branching",
    ]);

    const unsorted = [
      { title: "Branching", githubPath: "p/m/assignments/Branching" },
      { title: "Extra Unlisted", githubPath: "p/m/assignments/Extra Unlisted" },
      {
        title: "Inisialisasi Repository",
        githubPath: "p/m/assignments/Inisialisasi Repository",
      },
      {
        title: "Staging dan Commit Pertama",
        githubPath: "p/m/assignments/Staging dan Commit Pertama",
      },
    ];

    const sorted = sortChildrenByIndexOrder(unsorted, ordered);
    assert.deepEqual(
      sorted.map((item) => item.title),
      [
        "Inisialisasi Repository",
        "Staging dan Commit Pertama",
        "Branching",
        "Extra Unlisted",
      ],
    );
  });
});

describe("resolveSyllabusMarkdownUrl", () => {
  const fixture = buildIndexData([
    {
      title: "0 - Roadmap",
      githubPath: "0 - Roadmap",
      modules: [
        {
          title: "Career Path",
          githubPath: "0 - Roadmap/Career Path",
          lessons: [],
          assignments: [],
          resources: [],
        },
      ],
    },
    {
      title: "1 - JavaScript",
      githubPath: "1 - JavaScript",
      modules: [
        {
          title: "JS-00 - Git dan GitHub",
          githubPath: "1 - JavaScript/JS-00 - Git dan GitHub",
          lessons: [],
          assignments: [
            {
              title: "Branching",
              githubPath:
                "1 - JavaScript/JS-00 - Git dan GitHub/assignments/Branching",
            },
          ],
          resources: [],
        },
      ],
    },
  ]);

  const repoConfig = {
    owner: "PrivateStack-TownHall",
    repo: "Syllabus",
    branch: "master",
  };

  it("maps ../README.md back-links in assignments to the parent VICA module route", () => {
    const resolved = resolveSyllabusMarkdownUrl(
      "../README.md",
      "1 - JavaScript/JS-00 - Git dan GitHub/assignments/Branching",
      fixture,
      repoConfig,
    );
    assert.equal(resolved, "/programs/javascript/modules/js-00-git-dan-github");
  });

  it("maps ../README.md back-links in Roadmap modules to the parent VICA program route", () => {
    const resolved = resolveSyllabusMarkdownUrl(
      "../README.md",
      "0 - Roadmap/Career Path",
      fixture,
      repoConfig,
    );
    assert.equal(resolved, "/programs/roadmap");
  });

  it("maps relative SVG/image assets to raw.githubusercontent.com", () => {
    const resolved = resolveSyllabusMarkdownUrl(
      "./career-path.svg",
      "0 - Roadmap/Career Path",
      fixture,
      repoConfig,
    );
    assert.equal(
      resolved,
      "https://raw.githubusercontent.com/PrivateStack-TownHall/Syllabus/master/0%20-%20Roadmap/Career%20Path/career-path.svg",
    );
  });

  it("rejects unsafe javascript: URLs", () => {
    assert.equal(
      resolveSyllabusMarkdownUrl(
        "javascript:alert(1)",
        "0 - Roadmap/Career Path",
        fixture,
        repoConfig,
      ),
      "",
    );
  });
});

describe("parseMarkdownSegments (<details> collapsible blocks)", () => {
  it("extracts collapsible <details>/<summary> blocks and preserves inner Markdown", () => {
    const md = [
      "# Career Path",
      "",
      "<details>",
      "<summary><strong>🔵 Junior (0 - 1.5 tahun)</strong> — klik untuk detail</summary>",
      "<br>",
      "",
      "**Fokus:**",
      "- Fundamental",
      "</details>",
      "",
      "Penutup.",
    ].join("\n");

    const segments = parseMarkdownSegments(md);
    assert.equal(segments.length, 3);
    assert.deepEqual(segments[0], { kind: "markdown", content: "# Career Path" });
    assert.deepEqual(segments[1], {
      kind: "details",
      summary: "**🔵 Junior (0 - 1.5 tahun)** — klik untuk detail",
      body: "**Fokus:**\n- Fundamental",
    });
    assert.deepEqual(segments[2], { kind: "markdown", content: "Penutup." });
  });

  it("does not split <details> tags inside fenced code blocks", () => {
    const md = [
      "Contoh HTML:",
      "```html",
      "<details>",
      "<summary>Judul</summary>",
      "</details>",
      "```",
    ].join("\n");

    const segments = parseMarkdownSegments(md);
    assert.equal(segments.length, 1);
    assert.equal(segments[0].kind, "markdown");
  });
});
