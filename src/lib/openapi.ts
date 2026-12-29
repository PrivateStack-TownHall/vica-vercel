export interface OpenApiDocument {
  openapi: "3.0.3";
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: Array<{
    url: string;
    description: string;
  }>;
  tags: Array<{
    name: string;
    description: string;
  }>;
  paths: Record<string, unknown>;
  components: {
    parameters: Record<string, unknown>;
    schemas: Record<string, unknown>;
  };
}

export function getOpenApiSpec(): OpenApiDocument {
  return {
    openapi: "3.0.3",
    info: {
      title: "VICA Learning Portal API",
      version: "1.0.0",
      description: [
        "REST API untuk VICA (Vincent's Coding Academy) menggunakan pola URL bertingkat berbasis slug yang konsisten dan aman dari collision.",
        "",
        "Aturan slug:",
        "- Normalisasi huruf kecil, transliterasi aksen Latin, separator tunggal `-`, tanpa `--` atau `-` di awal/akhir.",
        "- Prefix urutan numerik dihilangkan (contoh: `1 - JavaScript` -> `javascript`).",
        "- Slug dipisahkan per level hierarki (`programSlug` / `moduleSlug` / item slug); collision dalam satu scope parent diselesaikan secara deterministik (`-2`, `-3`, ...).",
        "- `githubPath` dipertahankan utuh untuk mengambil konten Markdown dan file dari repositori `PrivateStack-TownHall/Syllabus`.",
        "- URL web lama (`/programs/1---javascript`, `/modules/{legacy}`, `/lessons/{legacy}`, `/assignments/{legacy}`, `/resources/{legacy}`) dialihkan otomatis dengan HTTP 308 ke URL bertingkat kanonik.",
      ].join("\n"),
    },
    servers: [
      {
        url: "/",
        description: "Current server",
      },
    ],
    tags: [
      { name: "Programs", description: "Learning path programs" },
      { name: "Modules", description: "Program modules" },
      { name: "Lessons", description: "Markdown lesson materials" },
      { name: "Assignments", description: "Coding assignments and exercises" },
      { name: "Resources", description: "Downloadable learning assets" },
      { name: "Downloads", description: "File download proxy" },
      { name: "Docs", description: "OpenAPI specification" },
    ],
    components: {
      parameters: {
        ProgramSlugParam: {
          name: "programSlug",
          in: "path",
          required: true,
          description: "Slug kanonik program (contoh: `javascript`).",
          schema: {
            type: "string",
            pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            example: "javascript",
          },
        },
        ModuleSlugParam: {
          name: "moduleSlug",
          in: "path",
          required: true,
          description: "Slug kanonik modul dalam program (contoh: `js-00-git-dan-github`).",
          schema: {
            type: "string",
            pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            example: "js-00-git-dan-github",
          },
        },
        LessonSlugParam: {
          name: "lessonSlug",
          in: "path",
          required: true,
          description: "Slug kanonik lesson dalam modul (contoh: `git-dan-github`).",
          schema: {
            type: "string",
            pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            example: "git-dan-github",
          },
        },
        AssignmentSlugParam: {
          name: "assignmentSlug",
          in: "path",
          required: true,
          description: "Slug kanonik assignment dalam modul (contoh: `branching` atau `teori`).",
          schema: {
            type: "string",
            pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            example: "branching",
          },
        },
        ResourceSlugParam: {
          name: "resourceSlug",
          in: "path",
          required: true,
          description: "Slug kanonik resource dalam modul (contoh: `readme-md`).",
          schema: {
            type: "string",
            pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
            example: "readme-md",
          },
        },
        ProgramSlugQuery: {
          name: "programSlug",
          in: "query",
          required: false,
          description: "Filter hasil berdasarkan `programSlug`.",
          schema: { type: "string", example: "javascript" },
        },
        ModuleSlugQuery: {
          name: "moduleSlug",
          in: "query",
          required: false,
          description: "Filter hasil berdasarkan `moduleSlug`.",
          schema: { type: "string", example: "js-00-git-dan-github" },
        },
        IncludeMarkdownQuery: {
          name: "includeMarkdown",
          in: "query",
          required: false,
          description: "Set `true` untuk ikut memuat konten Markdown dari GitHub.",
          schema: { type: "boolean", default: false },
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          required: ["message"],
          properties: {
            message: { type: "string", example: "Resource not found" },
          },
        },
        ProgramSummary: {
          type: "object",
          required: ["id", "slug", "title", "githubPath", "url"],
          properties: {
            id: { type: "string", example: "program-75afef402d41" },
            slug: { type: "string", example: "javascript" },
            title: { type: "string", example: "1 - JavaScript" },
            githubPath: { type: "string", example: "1 - JavaScript" },
            url: { type: "string", example: "/programs/javascript" },
            moduleCount: { type: "integer", example: 15 },
          },
        },
        ModuleSummary: {
          type: "object",
          required: ["id", "slug", "title", "programSlug", "githubPath", "url"],
          properties: {
            id: { type: "string", example: "module-cd3295b69b59" },
            slug: { type: "string", example: "js-00-git-dan-github" },
            title: { type: "string", example: "JS-00 - Git dan GitHub" },
            programSlug: { type: "string", example: "javascript" },
            programTitle: { type: "string", example: "1 - JavaScript" },
            githubPath: {
              type: "string",
              example: "1 - JavaScript/JS-00 - Git dan GitHub",
            },
            url: {
              type: "string",
              example: "/programs/javascript/modules/js-00-git-dan-github",
            },
            lessonCount: { type: "integer", example: 1 },
            assignmentCount: { type: "integer", example: 10 },
            resourceCount: { type: "integer", example: 1 },
          },
        },
        LessonItem: {
          type: "object",
          required: [
            "id",
            "slug",
            "title",
            "programSlug",
            "moduleSlug",
            "githubPath",
            "url",
          ],
          properties: {
            id: { type: "string", example: "lesson-2065e98369b8" },
            slug: { type: "string", example: "git-dan-github" },
            title: { type: "string", example: "Git dan GitHub" },
            programSlug: { type: "string", example: "javascript" },
            moduleSlug: { type: "string", example: "js-00-git-dan-github" },
            programTitle: { type: "string", example: "1 - JavaScript" },
            moduleTitle: { type: "string", example: "JS-00 - Git dan GitHub" },
            githubPath: {
              type: "string",
              example: "1 - JavaScript/JS-00 - Git dan GitHub/lessons/Git dan GitHub",
            },
            url: {
              type: "string",
              example:
                "/programs/javascript/modules/js-00-git-dan-github/lessons/git-dan-github",
            },
            markdown: { type: "string", nullable: true },
          },
        },
        AssignmentItem: {
          type: "object",
          required: [
            "id",
            "slug",
            "title",
            "programSlug",
            "moduleSlug",
            "githubPath",
            "url",
          ],
          properties: {
            id: { type: "string", example: "assignment-6a9f817db0ee" },
            slug: { type: "string", example: "branching" },
            title: { type: "string", example: "Branching" },
            programSlug: { type: "string", example: "javascript" },
            moduleSlug: { type: "string", example: "js-00-git-dan-github" },
            programTitle: { type: "string", example: "1 - JavaScript" },
            moduleTitle: { type: "string", example: "JS-00 - Git dan GitHub" },
            githubPath: {
              type: "string",
              example: "1 - JavaScript/JS-00 - Git dan GitHub/assignments/Branching",
            },
            url: {
              type: "string",
              example:
                "/programs/javascript/modules/js-00-git-dan-github/assignments/branching",
            },
            markdown: { type: "string", nullable: true },
          },
        },
        ResourceItem: {
          type: "object",
          required: [
            "id",
            "slug",
            "title",
            "programSlug",
            "moduleSlug",
            "githubPath",
            "url",
          ],
          properties: {
            id: { type: "string", example: "resource-a9462e5eae33" },
            slug: { type: "string", example: "readme-md" },
            title: { type: "string", example: "README.md" },
            type: { type: "string", example: "md" },
            size: { type: "string", example: "-" },
            programSlug: { type: "string", example: "javascript" },
            moduleSlug: { type: "string", example: "js-00-git-dan-github" },
            programTitle: { type: "string", example: "1 - JavaScript" },
            moduleTitle: { type: "string", example: "JS-00 - Git dan GitHub" },
            githubPath: {
              type: "string",
              example: "1 - JavaScript/JS-00 - Git dan GitHub/resources/README.md",
            },
            downloadUrl: {
              type: "string",
              nullable: true,
              example:
                "https://raw.githubusercontent.com/PrivateStack-TownHall/Syllabus/master/1%20-%20JavaScript/JS-00%20-%20Git%20dan%20GitHub/resources/README.md",
            },
            url: {
              type: "string",
              example:
                "/programs/javascript/modules/js-00-git-dan-github/resources/readme-md",
            },
          },
        },
        ProgramDetail: {
          allOf: [
            { $ref: "#/components/schemas/ProgramSummary" },
            {
              type: "object",
              properties: {
                modules: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ModuleSummary" },
                },
              },
            },
          ],
        },
        ModuleDetail: {
          allOf: [
            { $ref: "#/components/schemas/ModuleSummary" },
            {
              type: "object",
              properties: {
                lessons: {
                  type: "array",
                  items: { $ref: "#/components/schemas/LessonItem" },
                },
                assignments: {
                  type: "array",
                  items: { $ref: "#/components/schemas/AssignmentItem" },
                },
                resources: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ResourceItem" },
                },
              },
            },
          ],
        },
      },
    },
    paths: {
      "/api/openapi.json": {
        get: {
          tags: ["Docs"],
          summary: "Get OpenAPI 3.0.3 JSON specification",
          operationId: "getOpenApiSpec",
          responses: {
            "200": {
              description: "OpenAPI 3.0.3 document",
              content: {
                "application/json": {
                  schema: { type: "object" },
                },
              },
            },
          },
        },
      },
      "/api/programs": {
        get: {
          tags: ["Programs"],
          summary: "List all programs",
          operationId: "listPrograms",
          responses: {
            "200": {
              description: "Daftar semua program",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      total: { type: "integer" },
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/ProgramSummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/programs/{programSlug}": {
        get: {
          tags: ["Programs"],
          summary: "Get program detail and its modules",
          operationId: "getProgram",
          parameters: [{ $ref: "#/components/parameters/ProgramSlugParam" }],
          responses: {
            "200": {
              description: "Detail program beserta daftar modul",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/ProgramDetail" },
                    },
                  },
                },
              },
            },
            "308": {
              description: "Permanent redirect dari legacy program slug ke slug kanonik",
              headers: {
                Location: {
                  description: "URL kanonik API program",
                  schema: { type: "string", example: "/api/programs/javascript" },
                },
              },
            },
            "404": {
              description: "Program tidak ditemukan",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/modules": {
        get: {
          tags: ["Modules"],
          summary: "List all modules",
          operationId: "listModules",
          parameters: [{ $ref: "#/components/parameters/ProgramSlugQuery" }],
          responses: {
            "200": {
              description: "Daftar modul",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      total: { type: "integer" },
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/ModuleSummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/programs/{programSlug}/modules/{moduleSlug}": {
        get: {
          tags: ["Modules"],
          summary: "Get module detail with scoped lessons, assignments, and resources",
          operationId: "getModule",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugParam" },
            { $ref: "#/components/parameters/ModuleSlugParam" },
          ],
          responses: {
            "200": {
              description: "Detail modul",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/ModuleDetail" },
                    },
                  },
                },
              },
            },
            "404": {
              description: "Modul tidak ditemukan dalam program tersebut",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/lessons": {
        get: {
          tags: ["Lessons"],
          summary: "List all lessons",
          operationId: "listLessons",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugQuery" },
            { $ref: "#/components/parameters/ModuleSlugQuery" },
          ],
          responses: {
            "200": {
              description: "Daftar lesson",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      total: { type: "integer" },
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/LessonItem" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/programs/{programSlug}/modules/{moduleSlug}/lessons/{lessonSlug}": {
        get: {
          tags: ["Lessons"],
          summary: "Get lesson detail within program and module context",
          operationId: "getLesson",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugParam" },
            { $ref: "#/components/parameters/ModuleSlugParam" },
            { $ref: "#/components/parameters/LessonSlugParam" },
            { $ref: "#/components/parameters/IncludeMarkdownQuery" },
          ],
          responses: {
            "200": {
              description: "Detail lesson",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/LessonItem" },
                    },
                  },
                },
              },
            },
            "404": {
              description: "Lesson tidak ditemukan pada program/modul tersebut",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/assignments": {
        get: {
          tags: ["Assignments"],
          summary: "List all assignments",
          operationId: "listAssignments",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugQuery" },
            { $ref: "#/components/parameters/ModuleSlugQuery" },
          ],
          responses: {
            "200": {
              description: "Daftar assignment",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      total: { type: "integer" },
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/AssignmentItem" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/programs/{programSlug}/modules/{moduleSlug}/assignments/{assignmentSlug}": {
        get: {
          tags: ["Assignments"],
          summary: "Get assignment detail within program and module context",
          operationId: "getAssignment",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugParam" },
            { $ref: "#/components/parameters/ModuleSlugParam" },
            { $ref: "#/components/parameters/AssignmentSlugParam" },
            { $ref: "#/components/parameters/IncludeMarkdownQuery" },
          ],
          responses: {
            "200": {
              description: "Detail assignment",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/AssignmentItem" },
                    },
                  },
                },
              },
            },
            "404": {
              description: "Assignment tidak ditemukan pada program/modul tersebut",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/resources": {
        get: {
          tags: ["Resources"],
          summary: "List all resources",
          operationId: "listResources",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugQuery" },
            { $ref: "#/components/parameters/ModuleSlugQuery" },
          ],
          responses: {
            "200": {
              description: "Daftar resource",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      total: { type: "integer" },
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/ResourceItem" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/programs/{programSlug}/modules/{moduleSlug}/resources/{resourceSlug}": {
        get: {
          tags: ["Resources"],
          summary: "Get resource detail within program and module context",
          operationId: "getResource",
          parameters: [
            { $ref: "#/components/parameters/ProgramSlugParam" },
            { $ref: "#/components/parameters/ModuleSlugParam" },
            { $ref: "#/components/parameters/ResourceSlugParam" },
          ],
          responses: {
            "200": {
              description: "Detail resource",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/ResourceItem" },
                    },
                  },
                },
              },
            },
            "404": {
              description: "Resource tidak ditemukan pada program/modul tersebut",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/download": {
        get: {
          tags: ["Downloads"],
          summary: "Proxy download file from a resource URL",
          operationId: "downloadResource",
          parameters: [
            {
              name: "url",
              in: "query",
              required: true,
              description: "Direct download URL of the resource file",
              schema: { type: "string", format: "uri" },
            },
          ],
          responses: {
            "200": {
              description: "File attachment stream",
              content: {
                "application/octet-stream": {
                  schema: { type: "string", format: "binary" },
                },
              },
            },
            "400": {
              description: "Parameter `url` tidak disertakan",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            "403": {
              description: "URL tidak berasal dari repositori silabus yang diizinkan",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            "404": {
              description: "File tidak ditemukan di upstream",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            "502": {
              description: "Gagal mengunduh file dari upstream",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
    },
  };
}
