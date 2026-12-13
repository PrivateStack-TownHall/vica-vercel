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

### Programs

Structured learning paths curated from the [`PrivateStack-TownHall/Syllabus`](https://github.com/PrivateStack-TownHall/Syllabus) repository, including:

* Roadmap
* JavaScript
* Back End
* Front End
* TypeScript
* OOP MVC
* Web Design

### Modules

Each Program is organized into focused Modules grouping related materials, viewable in both Grid and Table layouts with search filtering.

### Lessons & Assignments

Markdown-based learning materials and practical coding challenges rendered directly from `README.md` files in GitHub via `react-markdown` and `remark-gfm`.

### Resources

Downloadable learning assets with file-type icons and a built-in download proxy endpoint (`/download`).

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

List views remain available at `/programs`, `/modules`, `/lessons`, `/assignments`, and `/resources`. Legacy flat detail URLs automatically redirect (`308 Permanent Redirect`) to their canonical nested paths.

---

## GitHub-Driven Architecture

VICA consumes curriculum metadata and content directly from `PrivateStack-TownHall/Syllabus`:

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
│       └── README.md
└── JS-01 - Introduction to JavaScript
```

1. **Static Index Snapshot (`src/data/index.json`)**: Generated via `npm run generate:index`, producing clean scoped slugs, deterministic collision handling, and `githubPath`-based stable IDs without modifying the source repository paths.
2. **Live Markdown Content**: Lesson and Assignment detail pages fetch `README.md` directly from GitHub using each item's `githubPath`.

---

## Tech Stack

* **Framework**: Next.js 16 (App Router) & React 19
* **Language**: TypeScript 5
* **Styling & UI**: Tailwind CSS v4, Shadcn UI (Radix UI), Framer Motion, Lucide React, React Icons
* **Data Fetching**: TanStack Query, Axios
* **Markdown**: `react-markdown`, `remark-gfm`, `@tailwindcss/typography`
* **API Documentation**: OpenAPI 3.0.3 + Swagger UI (`/swagger`)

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
GITHUB_TOKEN=
```

The public Syllabus repository can be read without a token. If you use a token
for a private source repository or higher API limits, set the server-only
`GITHUB_TOKEN`; the legacy `NEXT_PUBLIC_GITHUB_TOKEN` remains supported as a
fallback.

### 3. Available Scripts

```bash
npm run dev             # Start development server on http://localhost:3015
npm run build           # Create production build
npm run start           # Start production server
npm run lint            # Run ESLint
npm test                # Run slug, lookup, collision, and OpenAPI tests
npm run generate:index  # Regenerate src/data/index.json from GitHub Syllabus
```

---

## Author

**Vincent Guizot**

Built with ❤️ for developers and lifelong learners.
