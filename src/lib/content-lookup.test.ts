import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  getAssignmentPath,
  getLessonPath,
  getModulePath,
  getProgramPath,
  getResourcePath,
} from "@/constants/routes";
import {
  findAssignment,
  findLesson,
  findModule,
  findProgram,
  findResource,
  resolveLegacyAssignmentRedirect,
  resolveLegacyLessonRedirect,
  resolveLegacyModuleRedirect,
  resolveLegacyResourceRedirect,
  resolveProgramRoute,
} from "@/lib/content-lookup";
import { data as realIndexData } from "@/lib/data";
import {
  assertIndexIntegrity,
  buildIndexData,
  validateIndexIntegrity,
} from "@/scripts/index-builder";
import { deriveLegacySlug } from "@/utils/slugify";

const CLEAN_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe("scoped entity lookup and route builders", () => {
  const fixture = buildIndexData([
    {
      title: "1 - JavaScript",
      githubPath: "1 - JavaScript",
      modules: [
        {
          title: "JS-07 - Function",
          githubPath: "1 - JavaScript/JS-07 - Function",
          lessons: [
            {
              title: "Intro",
              githubPath: "1 - JavaScript/JS-07 - Function/lessons/Intro",
            },
          ],
          assignments: [
            {
              title: "Default Parameter",
              githubPath:
                "1 - JavaScript/JS-07 - Function/assignments/Default Parameter",
            },
          ],
          resources: [
            {
              title: "README.md",
              githubPath: "1 - JavaScript/JS-07 - Function/resources/README.md",
              downloadUrl: "https://example.com/js07/README.md",
            },
            {
              title: "guide.pdf",
              githubPath:
                "1 - JavaScript/JS-07 - Function/resources/slides/guide.pdf",
              downloadUrl: "https://example.com/js07/slides/guide.pdf",
            },
            {
              title: "guide.pdf",
              githubPath:
                "1 - JavaScript/JS-07 - Function/resources/cheatsheet/guide.pdf",
              downloadUrl: "https://example.com/js07/cheatsheet/guide.pdf",
            },
          ],
        },
        {
          title: "JS-12 - ES6 Modern JavaScript",
          githubPath: "1 - JavaScript/JS-12 - ES6 Modern JavaScript",
          lessons: [
            {
              title: "Intro",
              githubPath:
                "1 - JavaScript/JS-12 - ES6 Modern JavaScript/lessons/Intro",
            },
          ],
          assignments: [
            {
              title: "Default Parameter",
              githubPath:
                "1 - JavaScript/JS-12 - ES6 Modern JavaScript/assignments/Default Parameter",
            },
          ],
          resources: [
            {
              title: "README.md",
              githubPath:
                "1 - JavaScript/JS-12 - ES6 Modern JavaScript/resources/README.md",
              downloadUrl: "https://example.com/js12/README.md",
            },
          ],
        },
      ],
    },
  ]);

  it("resolves same-titled items in different modules using parent context", () => {
    const a1 = findAssignment(
      "javascript",
      "js-07-function",
      "default-parameter",
      fixture,
    );
    const a2 = findAssignment(
      "javascript",
      "js-12-es6-modern-javascript",
      "default-parameter",
      fixture,
    );

    assert.ok(a1);
    assert.ok(a2);
    assert.notEqual(a1.id, a2.id);
    assert.equal(
      a1.githubPath,
      "1 - JavaScript/JS-07 - Function/assignments/Default Parameter",
    );
    assert.equal(
      a2.githubPath,
      "1 - JavaScript/JS-12 - ES6 Modern JavaScript/assignments/Default Parameter",
    );

    // Wrong parent module/program must not resolve
    assert.equal(
      findAssignment("back-end", "js-07-function", "default-parameter", fixture),
      null,
    );
    assert.equal(
      findAssignment("javascript", "unknown-module", "default-parameter", fixture),
      null,
    );
  });

  it("keeps resources from different folders separate and resolvable", () => {
    const slidesGuide = findResource(
      "javascript",
      "js-07-function",
      "slides-guide-pdf",
      fixture,
    );
    const cheatsheetGuide = findResource(
      "javascript",
      "js-07-function",
      "cheatsheet-guide-pdf",
      fixture,
    );

    assert.ok(slidesGuide);
    assert.ok(cheatsheetGuide);
    assert.equal(
      slidesGuide.githubPath,
      "1 - JavaScript/JS-07 - Function/resources/slides/guide.pdf",
    );
    assert.equal(
      cheatsheetGuide.githubPath,
      "1 - JavaScript/JS-07 - Function/resources/cheatsheet/guide.pdf",
    );
    assert.equal(slidesGuide.type, "pdf");
    assert.notEqual(slidesGuide.id, cheatsheetGuide.id);

    const readme = findResource(
      "javascript",
      "js-07-function",
      "readme-md",
      fixture,
    );
    assert.ok(readme);
    assert.equal(readme.type, "md");
  });

  it("builds canonical nested URLs", () => {
    assert.equal(getProgramPath("javascript"), "/programs/javascript");
    assert.equal(
      getModulePath("javascript", "js-07-function"),
      "/programs/javascript/modules/js-07-function",
    );
    assert.equal(
      getLessonPath("javascript", "js-07-function", "intro"),
      "/programs/javascript/modules/js-07-function/lessons/intro",
    );
    assert.equal(
      getAssignmentPath("javascript", "js-07-function", "default-parameter"),
      "/programs/javascript/modules/js-07-function/assignments/default-parameter",
    );
    assert.equal(
      getResourcePath("javascript", "js-07-function", "slides-guide-pdf"),
      "/programs/javascript/modules/js-07-function/resources/slides-guide-pdf",
    );
  });

  it("redirects legacy URLs deterministically and rejects ambiguous short slugs", () => {
    assert.deepEqual(resolveProgramRoute("1---javascript", fixture).kind, "redirect");
    const progRes = resolveProgramRoute("1---javascript", fixture);
    assert.equal(progRes.kind, "redirect");
    if (progRes.kind === "redirect") {
      assert.equal(progRes.target, "/programs/javascript");
    }

    assert.equal(
      resolveLegacyModuleRedirect("1---javascript-js-07---function", fixture),
      "/programs/javascript/modules/js-07-function",
    );
    assert.equal(
      resolveLegacyLessonRedirect(
        "1---javascript-js-07---function-intro",
        fixture,
      ),
      "/programs/javascript/modules/js-07-function/lessons/intro",
    );
    assert.equal(
      resolveLegacyAssignmentRedirect(
        "1---javascript-js-12---es6-modern-javascript-default-parameter",
        fixture,
      ),
      "/programs/javascript/modules/js-12-es6-modern-javascript/assignments/default-parameter",
    );
    assert.equal(
      resolveLegacyResourceRedirect(
        "1---javascriptjs-07---functionresourcesreadmemd",
        fixture,
      ),
      "/programs/javascript/modules/js-07-function/resources/readme-md",
    );

    // Ambiguous bare slug present in 2 modules must not guess
    assert.equal(
      resolveLegacyAssignmentRedirect("default-parameter", fixture),
      null,
    );
    assert.equal(resolveLegacyLessonRedirect("non-existent", fixture), null);
  });
});

describe("cross-program same-module-slug isolation", () => {
  it("keeps modules and child items isolated when two programs share the same module slug", () => {
    const multiProgram = buildIndexData([
      {
        title: "1 - Program A",
        githubPath: "1 - Program A",
        modules: [
          {
            title: "Fundamentals",
            githubPath: "1 - Program A/Fundamentals",
            lessons: [
              {
                title: "Welcome",
                githubPath: "1 - Program A/Fundamentals/lessons/Welcome",
              },
            ],
            assignments: [
              {
                title: "teori",
                githubPath: "1 - Program A/Fundamentals/assignments/teori",
              },
            ],
            resources: [
              {
                title: "README.md",
                githubPath: "1 - Program A/Fundamentals/resources/README.md",
              },
            ],
          },
        ],
      },
      {
        title: "2 - Program B",
        githubPath: "2 - Program B",
        modules: [
          {
            title: "Fundamentals",
            githubPath: "2 - Program B/Fundamentals",
            lessons: [
              {
                title: "Welcome",
                githubPath: "2 - Program B/Fundamentals/lessons/Welcome",
              },
            ],
            assignments: [
              {
                title: "teori",
                githubPath: "2 - Program B/Fundamentals/assignments/teori",
              },
            ],
            resources: [
              {
                title: "README.md",
                githubPath: "2 - Program B/Fundamentals/resources/README.md",
              },
            ],
          },
        ],
      },
    ]);

    assert.deepEqual(validateIndexIntegrity(multiProgram), []);

    const modA = findModule("program-a", "fundamentals", multiProgram);
    const modB = findModule("program-b", "fundamentals", multiProgram);
    assert.ok(modA && modB);
    assert.equal(modA.lessons?.length, 1);
    assert.equal(modB.lessons?.length, 1);
    assert.equal(
      modA.lessons?.[0].githubPath,
      "1 - Program A/Fundamentals/lessons/Welcome",
    );
    assert.equal(
      modB.lessons?.[0].githubPath,
      "2 - Program B/Fundamentals/lessons/Welcome",
    );

    const assignA = findAssignment("program-a", "fundamentals", "teori", multiProgram);
    const assignB = findAssignment("program-b", "fundamentals", "teori", multiProgram);
    assert.ok(assignA && assignB);
    assert.notEqual(assignA.id, assignB.id);
    assert.equal(assignA.githubPath, "1 - Program A/Fundamentals/assignments/teori");
    assert.equal(assignB.githubPath, "2 - Program B/Fundamentals/assignments/teori");
  });
});

describe("static src/data/index.json integrity", () => {
  it("passes assertIndexIntegrity with zero issues", () => {
    assert.deepEqual(validateIndexIntegrity(realIndexData), []);
    assert.doesNotThrow(() => assertIndexIntegrity(realIndexData));
  });

  it("contains only valid clean slugs, unique IDs, and zero collisions within scopes", () => {
    const allIds = new Set<string>();

    const programSlugs = new Set<string>();
    for (const program of realIndexData.programs) {
      assert.match(program.slug, CLEAN_SLUG_PATTERN);
      assert.equal(programSlugs.has(program.slug), false);
      programSlugs.add(program.slug);
      assert.equal(allIds.has(program.id), false);
      allIds.add(program.id);
      assert.ok(findProgram(program.slug));
    }

    const moduleKeys = new Set<string>();
    for (const mod of realIndexData.modules) {
      assert.match(mod.slug, CLEAN_SLUG_PATTERN);
      const key = `${mod.programSlug}/${mod.slug}`;
      assert.equal(moduleKeys.has(key), false, `Duplicate module key: ${key}`);
      moduleKeys.add(key);
      assert.equal(allIds.has(mod.id), false);
      allIds.add(mod.id);
      assert.ok(findModule(mod.programSlug, mod.slug));
    }

    const lessonKeys = new Set<string>();
    for (const lesson of realIndexData.lessons) {
      assert.match(lesson.slug, CLEAN_SLUG_PATTERN);
      const key = `${lesson.programSlug}/${lesson.moduleSlug}/${lesson.slug}`;
      assert.equal(lessonKeys.has(key), false, `Duplicate lesson key: ${key}`);
      lessonKeys.add(key);
      assert.equal(allIds.has(lesson.id), false);
      allIds.add(lesson.id);
      assert.ok(findLesson(lesson.programSlug, lesson.moduleSlug, lesson.slug));
    }

    const assignmentKeys = new Set<string>();
    for (const assignment of realIndexData.assignments) {
      assert.match(assignment.slug, CLEAN_SLUG_PATTERN);
      const key = `${assignment.programSlug}/${assignment.moduleSlug}/${assignment.slug}`;
      assert.equal(
        assignmentKeys.has(key),
        false,
        `Duplicate assignment key: ${key}`,
      );
      assignmentKeys.add(key);
      assert.equal(allIds.has(assignment.id), false);
      allIds.add(assignment.id);
      assert.ok(
        findAssignment(
          assignment.programSlug,
          assignment.moduleSlug,
          assignment.slug,
        ),
      );
    }

    const resourceKeys = new Set<string>();
    for (const resource of realIndexData.resources) {
      assert.match(resource.slug, CLEAN_SLUG_PATTERN);
      const key = `${resource.programSlug}/${resource.moduleSlug}/${resource.slug}`;
      assert.equal(
        resourceKeys.has(key),
        false,
        `Duplicate resource key: ${key}`,
      );
      resourceKeys.add(key);
      assert.equal(allIds.has(resource.id), false);
      allIds.add(resource.id);
      assert.ok(
        findResource(resource.programSlug, resource.moduleSlug, resource.slug),
      );
    }
  });

  it("redirects every legacy URL from the real syllabus index to its canonical nested route", () => {
    for (const program of realIndexData.programs) {
      const legacy = deriveLegacySlug("program", program.githubPath)!;
      const resolved = resolveProgramRoute(legacy);
      assert.equal(resolved.kind, "redirect");
      if (resolved.kind === "redirect") {
        assert.equal(resolved.target, getProgramPath(program.slug));
      }
    }

    for (const mod of realIndexData.modules) {
      const legacy = deriveLegacySlug("module", mod.githubPath)!;
      assert.equal(
        resolveLegacyModuleRedirect(legacy),
        getModulePath(mod.programSlug, mod.slug),
      );
    }

    for (const lesson of realIndexData.lessons) {
      const legacy = deriveLegacySlug("lesson", lesson.githubPath)!;
      assert.equal(
        resolveLegacyLessonRedirect(legacy),
        getLessonPath(lesson.programSlug, lesson.moduleSlug, lesson.slug),
      );
    }

    for (const assignment of realIndexData.assignments) {
      const legacy = deriveLegacySlug("assignment", assignment.githubPath)!;
      assert.equal(
        resolveLegacyAssignmentRedirect(legacy),
        getAssignmentPath(
          assignment.programSlug,
          assignment.moduleSlug,
          assignment.slug,
        ),
      );
    }

    for (const resource of realIndexData.resources) {
      const legacy = deriveLegacySlug("resource", resource.githubPath)!;
      assert.equal(
        resolveLegacyResourceRedirect(legacy),
        getResourcePath(
          resource.programSlug,
          resource.moduleSlug,
          resource.slug,
        ),
      );
    }

    // Ambiguous bare slug "teori" (41 modules) returns null
    assert.equal(resolveLegacyAssignmentRedirect("teori"), null);
  });
});
