# VICA

![VICA Logo](./public/images/logo-landscape.png)

**Vincent's Coding Academy — Learning Portal**  
*Build. Code. Grow.*

VICA is a GitHub-driven **Learning Portal** and developer curriculum explorer designed for coding bootcamps, mentors, and self-paced learners.

> **Note:** VICA is **not** a traditional LMS (Learning Management System). It does not manage student enrollment, grading workflows, or course administration—instead, it serves as a fast, developer-friendly learning portal that turns a structured GitHub syllabus repository into a clean, browsable web experience.

## Live Demo

https://vica-navy.vercel.app/

---

## Core Features

### Programs & Modules

Structured learning paths curated from the [`PrivateStack-TownHall/Syllabus`](https://github.com/PrivateStack-TownHall/Syllabus) repository (**7 Programs**, **71 Modules**, **68 Lessons**, **465 Assignments**, **69 Resources**):

* `0 - Roadmap` (rendered directly from each roadmap module's `README.md`)
* `1 - JavaScript`
* `2 - Back End`
* `3 - Front End`
* `4 - TypeScript`
* `5 - OOP MVC`
* `6 - Web Design`

Every catalog page (`/programs`, `/modules`, `/lessons`, `/assignments`, `/resources`) is server-rendered from the static index with instant client-side search filtering and Grid / Table view switching.

### Rich Markdown Rendering

Lesson, Assignment, and Roadmap pages render live Markdown directly from GitHub with:

* **GFM tables, checklists, and syntax blocks** via `react-markdown`, `remark-gfm`, and `@tailwindcss/typography`
* **Relative link rewriting** (`src/lib/markdown-links.ts`) mapping syllabus links (`../README.md`, asset paths) to canonical VICA routes or raw GitHub assets
* **Collapsible `<details>` / `<summary>` blocks** (`src/lib/markdown-details.ts`)
* **Interactive Mermaid diagrams** rendered seamlessly inside Markdown content

### Resources & Hardened Download Proxy

Downloadable learning cheatsheets and assets with extension-based file icons and an SSRF-hardened `/download` proxy (`src/lib/download-security.ts`) that validates allowed `raw.githubusercontent.com` origins and sanitizes `Content-Disposition` filenames.

### REST API & Swagger UI

Read-only JSON endpoints backed by the static syllabus index and documented with OpenAPI 3.0.3:

* Interactive Swagger UI: `/swagger` (alias: `/api-docs`)
* OpenAPI 3.0.3 JSON spec: `/api/openapi.json`

---

## Content & URL Structure

VICA follows a hierarchical content model mirrored in its canonical URLs:

```txt
Program
 └── Module
      ├── Lessons
      ├── Assignments
      └── Resources
```

### Canonical Routes

* `/programs/{programSlug}`
* `/programs/{programSlug}/modules/{moduleSlug}`
* `/programs/{programSlug}/modules/{moduleSlug}/lessons/{lessonSlug}`
* `/programs/{programSlug}/modules/{moduleSlug}/assignments/{assignmentSlug}`
* `/programs/{programSlug}/modules/{moduleSlug}/resources/{resourceSlug}`

List views are available at `/programs`, `/modules`, `/lessons`, `/assignments`, and `/resources`. Legacy flat detail URLs automatically redirect (`308 Permanent Redirect`) via `src/proxy.ts` to their canonical nested paths.

---

## GitHub-Driven Architecture

VICA consumes curriculum metadata and content from `PrivateStack-TownHall/Syllabus`:

```txt
1 - JavaScript
├── JS-00 - Git dan GitHub
│   ├── lessons
│   │   └── Git dan GitHub
│   │       └── README.md
│   ├── assignments
│   │   └── Branching
│   │       └── README.md
│   └── resources
│       └── git-dan-github-cheatsheet.md
└── JS-01 - Introduction to JavaScript
```

1. **Static Index Snapshot (`src/data/index.json`)**: Generated via `npm run generate:index` (from GitHub Git Trees API or a local checkout via `SYLLABUS_LOCAL_PATH`), producing clean scoped slugs, deterministic collision handling, placeholder `resources/README.md` filtering, curriculum-ordered items, and `githubPath`-based stable IDs.
2. **Live Markdown Fetching (`src/services/github.service.ts`)**: Fetches `README.md` directly from `raw.githubusercontent.com` unauthenticated first, retrying with server-only `GITHUB_TOKEN` only on `401`/`404` for private repositories.

---

## Tech Stack

* **Framework**: Next.js 16 (App Router) & React 19
* **Language**: TypeScript 5
* **Styling & UI**: Tailwind CSS v4, Radix UI, Framer Motion, Lucide React, React Icons
* **HTTP Client**: Axios (server-only GitHub API & raw Markdown fetching)
* **Markdown**: `react-markdown`, `remark-gfm`, `@tailwindcss/typography`, Mermaid
* **API Documentation**: OpenAPI 3.0.3 + Swagger UI (`/swagger`)
* **Testing**: Node.js built-in test runner (`node:test`) via `tsx`

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and configure your GitHub syllabus source:

```env
NEXT_PUBLIC_GITHUB_OWNER=PrivateStack-TownHall
NEXT_PUBLIC_GITHUB_REPO=Syllabus
NEXT_PUBLIC_GITHUB_BRANCH=master
# Optional server-only GitHub token (leave unset for public repositories; do NOT prefix with NEXT_PUBLIC_)
GITHUB_TOKEN=
```

The public Syllabus repository can be read without a token. If you need a token for a private source repository or higher GitHub API rate limits, set the server-only `GITHUB_TOKEN` (legacy `NEXT_PUBLIC_GITHUB_TOKEN` remains supported as a fallback).

To sync `src/data/index.json` against a local Syllabus clone instead of GitHub API, set `SYLLABUS_LOCAL_PATH` before running `npm run generate:index`:

```bash
SYLLABUS_LOCAL_PATH=/path/to/Syllabus npm run generate:index
```

### 3. Available Scripts

```bash
npm run dev             # Start development server on http://localhost:3015
npm run build           # Create optimized production build & type-check
npm run start           # Start production server
npm run lint            # Run ESLint
npm test                # Run all 41 unit & integrity tests across 7 test suites
npm run generate:index  # Regenerate src/data/index.json from GitHub or local Syllabus
```

---

## Author

**Vincent Guizot**

Built with ❤️ for developers and lifelong learners.
