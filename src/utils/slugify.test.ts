import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mapAssignment } from "@/features/assignments/mappers/assignment.mapper";
import { mapLesson } from "@/features/lessons/mappers/lesson.mapper";
import { mapModule } from "@/features/modules/mappers/module.mapper";
import { mapProgram } from "@/features/programs/mappers/program.mapper";
import { mapResource } from "@/features/resources/mappers/resource.mapper";
import {
  assertIndexIntegrity,
  buildIndexData,
  validateIndexIntegrity,
  type RawProgramTree,
} from "@/scripts/index-builder";
import {
  createStableId,
  resolveUniqueSlugs,
  slugify,
  slugifyResourcePath,
} from "@/utils/slugify";

const CLEAN_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe("slugify", () => {
  it('converts "1 - JavaScript" to "javascript" instead of "1---javascript"', () => {
    assert.equal(slugify("1 - JavaScript"), "javascript");
    assert.equal(slugify("0 - Roadmap"), "roadmap");
    assert.equal(slugify("2 - Back End"), "back-end");
    assert.equal(slugify("01. Introduction"), "introduction");
  });

  it("produces single-hyphen separators with no double hyphens or leading/trailing separators", () => {
    const samples = [
      "   --Hello   ---   World--   ",
      "JS-00 - Git dan GitHub",
      "Perbandingan == vs ===",
      "Default & Rest Parameter",
      "keys, values, entries",
      "Constructor dengan super()",
      "Konfigurasi tsconfig.json",
      "foo___bar///baz",
    ];

    for (const sample of samples) {
      const result = slugify(sample);
      assert.match(result, CLEAN_SLUG_PATTERN, `Unexpected slug for "${sample}": "${result}"`);
      assert.equal(result.includes("--"), false);
      assert.equal(result.startsWith("-"), false);
      assert.equal(result.endsWith("-"), false);
    }

    assert.equal(slugify("JS-00 - Git dan GitHub"), "js-00-git-dan-github");
    assert.equal(slugify("Konfigurasi tsconfig.json"), "konfigurasi-tsconfig-json");
  });

  it("transliterates accented Latin characters", () => {
    assert.equal(slugify("Café & Résumé"), "cafe-resume");
    assert.equal(slugify("São Paulo Über Naïve"), "sao-paulo-uber-naive");
    assert.equal(slugify("Große Straße"), "grosse-strasse");
  });

  it("never silently produces an empty slug", () => {
    assert.throws(() => slugify(""), /Cannot generate non-empty slug/);
    assert.throws(() => slugify("   ---   "), /Cannot generate non-empty slug/);
    assert.throws(() => slugify("!!! 🚀 ???"), /Cannot generate non-empty slug/);

    assert.equal(
      slugify("!!!", { fallback: "item-fallback" }),
      "item-fallback",
    );
    assert.equal(slugify("1 - "), "1");
  });
});

describe("slugifyResourcePath", () => {
  it("preserves path segment separation so different folders/files never merge", () => {
    const modulePath = "1 - JavaScript/JS-01 - Introduction to JavaScript";

    const slugA = slugifyResourcePath(`${modulePath}/resources/ab/c.pdf`, modulePath);
    const slugB = slugifyResourcePath(`${modulePath}/resources/a/bc.pdf`, modulePath);
    const slugSlides = slugifyResourcePath(
      `${modulePath}/resources/slides/README.md`,
      modulePath,
    );
    const slugCheatsheet = slugifyResourcePath(
      `${modulePath}/resources/cheatsheet/README.md`,
      modulePath,
    );
    const slugRoot = slugifyResourcePath(
      `${modulePath}/resources/README.md`,
      modulePath,
    );

    assert.equal(slugA, "ab-c-pdf");
    assert.equal(slugB, "a-bc-pdf");
    assert.notEqual(slugA, slugB);

    assert.equal(slugSlides, "slides-readme-md");
    assert.equal(slugCheatsheet, "cheatsheet-readme-md");
    assert.notEqual(slugSlides, slugCheatsheet);

    assert.equal(slugRoot, "readme-md");
    assert.equal(slugRoot.includes("javascript"), false);
    assert.equal(slugRoot.includes("resourcesreadmemd"), false);
  });
});

describe("resolveUniqueSlugs", () => {
  it("resolves collisions deterministically regardless of input order", () => {
    const candidatesForward = [
      { identity: "1 - JS/M1/lessons/1 - Intro", baseSlug: slugify("1 - Intro") },
      { identity: "1 - JS/M1/lessons/2 - Intro", baseSlug: slugify("2 - Intro") },
      { identity: "1 - JS/M1/lessons/3 - Intro", baseSlug: slugify("3 - Intro") },
    ];
    const candidatesReversed = [...candidatesForward].reverse();

    const forwardMap = resolveUniqueSlugs(candidatesForward);
    const reversedMap = resolveUniqueSlugs(candidatesReversed);

    assert.deepEqual([...forwardMap.entries()].sort(), [...reversedMap.entries()].sort());
    assert.equal(forwardMap.get("1 - JS/M1/lessons/1 - Intro"), "intro");
    assert.equal(forwardMap.get("1 - JS/M1/lessons/2 - Intro"), "intro-2");
    assert.equal(forwardMap.get("1 - JS/M1/lessons/3 - Intro"), "intro-3");
  });

  it("does not overwrite an existing explicit suffixed slug when resolving collisions", () => {
    const result = resolveUniqueSlugs([
      { identity: "p/m/lessons/1 - Intro", baseSlug: slugify("1 - Intro") },
      { identity: "p/m/lessons/2 - Intro", baseSlug: slugify("2 - Intro") },
      { identity: "p/m/lessons/Intro 2", baseSlug: slugify("Intro 2") },
    ]);

    assert.equal(result.get("p/m/lessons/Intro 2"), "intro-2");
    assert.equal(result.get("p/m/lessons/1 - Intro"), "intro");
    assert.equal(result.get("p/m/lessons/2 - Intro"), "intro-3");
    assert.equal(new Set(result.values()).size, 3);
  });

  it("handles cascading collisions across colliding groups without duplicate slugs", () => {
    const result = resolveUniqueSlugs([
      { identity: "p/m/lessons/1 - Foo", baseSlug: slugify("1 - Foo") },
      { identity: "p/m/lessons/2 - Foo", baseSlug: slugify("2 - Foo") },
      { identity: "p/m/lessons/1 - Foo 2", baseSlug: slugify("1 - Foo 2") },
      { identity: "p/m/lessons/2 - Foo 2", baseSlug: slugify("2 - Foo 2") },
    ]);

    assert.equal(result.get("p/m/lessons/1 - Foo"), "foo");
    assert.equal(result.get("p/m/lessons/2 - Foo"), "foo-3");
    assert.equal(result.get("p/m/lessons/1 - Foo 2"), "foo-2");
    assert.equal(result.get("p/m/lessons/2 - Foo 2"), "foo-2-2");
    assert.equal(new Set(result.values()).size, 4);
  });

  it("handles case, punctuation, diacritic, and resource folder-vs-hyphen collisions deterministically", () => {
    const result = resolveUniqueSlugs([
      { identity: "p/m/resources/slides-intro.pdf", baseSlug: slugifyResourcePath("p/m/resources/slides-intro.pdf", "p/m") },
      { identity: "p/m/resources/slides/intro.pdf", baseSlug: slugifyResourcePath("p/m/resources/slides/intro.pdf", "p/m") },
      { identity: "p/m/resources/Slides/Intro.pdf", baseSlug: slugifyResourcePath("p/m/resources/Slides/Intro.pdf", "p/m") },
    ]);

    assert.equal(new Set(result.values()).size, 3);
    for (const slug of result.values()) {
      assert.match(slug, CLEAN_SLUG_PATTERN);
    }
  });

  it("throws explicitly if duplicate identities are passed into the same scope", () => {
    assert.throws(
      () =>
        resolveUniqueSlugs([
          { identity: "p/m/lessons/Intro", baseSlug: "intro" },
          { identity: "p/m/lessons/Intro", baseSlug: "intro" },
        ]),
      /Duplicate entity identity/,
    );
  });
});

describe("validateIndexIntegrity & assertIndexIntegrity", () => {
  it("detects duplicate slugs, duplicate IDs, invalid slugs, and orphan parents", () => {
    const corrupted = {
      programs: [
        { id: "p1", slug: "javascript", title: "JS", githubPath: "1 - JS" },
        { id: "p1", slug: "javascript", title: "JS 2", githubPath: "2 - JS" },
      ],
      modules: [
        {
          id: "m1",
          slug: "bad--slug",
          title: "Bad",
          programSlug: "missing-program",
          githubPath: "1 - JS/Bad",
        },
      ],
      lessons: [],
      assignments: [],
      resources: [],
    };

    const issues = validateIndexIntegrity(corrupted);
    const codes = new Set(issues.map((issue) => issue.code));
    assert.equal(codes.has("DUPLICATE_ID"), true);
    assert.equal(codes.has("DUPLICATE_SLUG"), true);
    assert.equal(codes.has("INVALID_SLUG"), true);
    assert.equal(codes.has("ORPHAN_PARENT"), true);
    assert.throws(() => assertIndexIntegrity(corrupted), /Index integrity check failed/);
  });
});

describe("buildIndexData & mappers", () => {
  it("keeps githubPath intact, derives stable IDs from githubPath, and separates parent/item slugs", () => {
    const trees: RawProgramTree[] = [
      {
        title: "1 - JavaScript",
        githubPath: "1 - JavaScript",
        modules: [
          {
            title: "JS-01 - Intro",
            githubPath: "1 - JavaScript/JS-01 - Intro",
            lessons: [
              {
                title: "Overview",
                githubPath: "1 - JavaScript/JS-01 - Intro/lessons/Overview",
              },
            ],
            assignments: [
              {
                title: "teori",
                githubPath: "1 - JavaScript/JS-01 - Intro/assignments/teori",
              },
            ],
            resources: [
              {
                title: "guide.pdf",
                githubPath: "1 - JavaScript/JS-01 - Intro/resources/slides/guide.pdf",
                downloadUrl: "https://example.com/slides/guide.pdf",
              },
              {
                title: "guide.pdf",
                githubPath: "1 - JavaScript/JS-01 - Intro/resources/notes/guide.pdf",
                downloadUrl: "https://example.com/notes/guide.pdf",
              },
            ],
          },
          {
            title: "JS-02 - Variables",
            githubPath: "1 - JavaScript/JS-02 - Variables",
            lessons: [
              {
                title: "Overview",
                githubPath: "1 - JavaScript/JS-02 - Variables/lessons/Overview",
              },
            ],
            assignments: [
              {
                title: "teori",
                githubPath: "1 - JavaScript/JS-02 - Variables/assignments/teori",
              },
            ],
            resources: [],
          },
        ],
      },
    ];

    const index = buildIndexData(trees);

    assert.equal(index.programs[0].slug, "javascript");
    assert.equal(index.programs[0].githubPath, "1 - JavaScript");
    assert.equal(index.modules[0].slug, "js-01-intro");
    assert.equal(index.modules[1].slug, "js-02-variables");

    // Same title in different modules share clean item slug but have distinct stable IDs
    assert.equal(index.lessons[0].slug, "overview");
    assert.equal(index.lessons[1].slug, "overview");
    assert.notEqual(index.lessons[0].id, index.lessons[1].id);
    assert.equal(
      index.lessons[0].id,
      createStableId("lesson", "1 - JavaScript/JS-01 - Intro/lessons/Overview"),
    );

    // Resources in different folders under the same module remain distinct
    assert.equal(index.resources[0].slug, "slides-guide-pdf");
    assert.equal(index.resources[1].slug, "notes-guide-pdf");
    assert.notEqual(index.resources[0].slug, index.resources[1].slug);
    assert.notEqual(index.resources[0].id, index.resources[1].id);
  });

  it("keeps all entity mappers consistent with the shared slug strategy", () => {
    const program = mapProgram({ name: "1 - JavaScript", path: "1 - JavaScript" });
    const mod = mapModule(
      { name: "JS-00 - Git dan GitHub", path: "1 - JavaScript/JS-00 - Git dan GitHub" },
      program.slug,
      program.title,
    );
    const lesson = mapLesson(
      {
        name: "Git dan GitHub",
        path: "1 - JavaScript/JS-00 - Git dan GitHub/lessons/Git dan GitHub",
      },
      {
        programSlug: program.slug,
        moduleSlug: mod.slug,
        programTitle: program.title,
        moduleTitle: mod.title,
      },
    );
    const assignment = mapAssignment(
      {
        name: "Branching",
        path: "1 - JavaScript/JS-00 - Git dan GitHub/assignments/Branching",
      },
      {
        programSlug: program.slug,
        moduleSlug: mod.slug,
        programTitle: program.title,
        moduleTitle: mod.title,
      },
    );
    const resource = mapResource(
      {
        name: "README.md",
        path: "1 - JavaScript/JS-00 - Git dan GitHub/resources/slides/README.md",
        size: 2048,
        download_url: "https://example.com/README.md",
      },
      {
        programSlug: program.slug,
        moduleSlug: mod.slug,
        moduleGithubPath: mod.githubPath,
      },
    );

    assert.equal(program.slug, "javascript");
    assert.equal(mod.slug, "js-00-git-dan-github");
    assert.equal(lesson.slug, "git-dan-github");
    assert.equal(assignment.slug, "branching");
    assert.equal(resource.slug, "slides-readme-md");
    assert.equal(resource.programSlug, "javascript");
    assert.equal(resource.moduleSlug, "js-00-git-dan-github");
  });
});
