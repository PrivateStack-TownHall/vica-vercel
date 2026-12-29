import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  serializeAssignment,
  serializeLesson,
  serializeModuleDetail,
  serializeProgramDetail,
  serializeResource,
} from "@/lib/api-serializers";
import {
  findAssignment,
  findLesson,
  findModule,
  findProgram,
  findResource,
} from "@/lib/content-lookup";
import { getOpenApiSpec } from "@/lib/openapi";

describe("OpenAPI 3.0.3 Swagger specification", () => {
  it("declares valid OpenAPI 3.0.3 metadata, schemas, and all canonical nested paths", () => {
    const spec = getOpenApiSpec();

    assert.equal(spec.openapi, "3.0.3");
    assert.ok(spec.info.title);
    assert.ok(spec.info.version);
    assert.ok(Array.isArray(spec.tags) && spec.tags.length > 0);

    const expectedPaths = [
      "/api/openapi.json",
      "/api/programs",
      "/api/programs/{programSlug}",
      "/api/modules",
      "/api/programs/{programSlug}/modules/{moduleSlug}",
      "/api/lessons",
      "/api/programs/{programSlug}/modules/{moduleSlug}/lessons/{lessonSlug}",
      "/api/assignments",
      "/api/programs/{programSlug}/modules/{moduleSlug}/assignments/{assignmentSlug}",
      "/api/resources",
      "/api/programs/{programSlug}/modules/{moduleSlug}/resources/{resourceSlug}",
      "/download",
    ];

    for (const expectedPath of expectedPaths) {
      assert.ok(
        expectedPath in spec.paths,
        `Missing OpenAPI path: ${expectedPath}`,
      );
    }

    const expectedSchemas = [
      "ErrorResponse",
      "ProgramSummary",
      "ProgramDetail",
      "ModuleSummary",
      "ModuleDetail",
      "LessonItem",
      "AssignmentItem",
      "ResourceItem",
    ];

    for (const schemaName of expectedSchemas) {
      assert.ok(
        schemaName in spec.components.schemas,
        `Missing OpenAPI schema: ${schemaName}`,
      );
    }
  });

  it("serializes real VICA entities with canonical nested URLs matching OpenAPI schemas", () => {
    const program = findProgram("javascript");
    assert.ok(program);
    const serializedProgram = serializeProgramDetail(program);
    assert.equal(serializedProgram.slug, "javascript");
    assert.equal(serializedProgram.url, "/programs/javascript");
    assert.equal(serializedProgram.modules.length, serializedProgram.moduleCount);

    const mod = findModule("javascript", "js-00-git-dan-github");
    assert.ok(mod);
    const serializedMod = serializeModuleDetail(mod);
    assert.equal(
      serializedMod.url,
      "/programs/javascript/modules/js-00-git-dan-github",
    );

    const lesson = findLesson(
      "back-end",
      "be-01-nodejs-and-expressjs",
      "nodejs-dan-expressjs",
    );
    assert.ok(lesson);
    assert.equal(
      serializeLesson(lesson).url,
      "/programs/back-end/modules/be-01-nodejs-and-expressjs/lessons/nodejs-dan-expressjs",
    );

    const assignment = findAssignment(
      "javascript",
      "js-00-git-dan-github",
      "branching",
    );
    assert.ok(assignment);
    assert.equal(
      serializeAssignment(assignment).url,
      "/programs/javascript/modules/js-00-git-dan-github/assignments/branching",
    );

    const resource = findResource(
      "back-end",
      "be-01-nodejs-and-expressjs",
      "nodejs-expressjs-cheatsheet-md",
    );
    assert.ok(resource);
    const serializedResource = serializeResource(resource);
    assert.equal(
      serializedResource.url,
      "/programs/back-end/modules/be-01-nodejs-and-expressjs/resources/nodejs-expressjs-cheatsheet-md",
    );
    assert.equal(serializedResource.type, "md");
  });
});
