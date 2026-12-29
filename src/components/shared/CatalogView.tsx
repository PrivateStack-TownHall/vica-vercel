"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import EmptyState from "@/components/shared/EmptyState";
import PageHeader from "@/components/shared/PageHeader";
import SearchBox from "@/components/shared/SearchBox";
import ViewSwitcher from "@/components/shared/ViewSwitcher";
import AssignmentGrid from "@/features/assignments/components/AssignmentGrid";
import AssignmentTable from "@/features/assignments/components/AssignmentTable";
import type { Assignment } from "@/features/assignments/types/assignment.type";
import LessonGrid from "@/features/lessons/components/LessonGrid";
import LessonTable from "@/features/lessons/components/LessonTable";
import type { Lesson } from "@/features/lessons/types/lesson.type";
import ModuleGrid from "@/features/modules/components/ModuleGrid";
import ModuleTable from "@/features/modules/components/ModuleTable";
import type { Module } from "@/features/modules/types/module.type";
import ProgramGrid from "@/features/programs/components/ProgramGrid";
import ProgramTable from "@/features/programs/components/ProgramTable";
import type { Program } from "@/features/programs/types/program.type";
import ResourceGrid from "@/features/resources/components/ResourceGrid";
import ResourceTable from "@/features/resources/components/ResourceTable";
import type { Resource } from "@/features/resources/types/resource.type";

type CatalogViewProps =
  | { kind: "programs"; items: Program[] }
  | { kind: "modules"; items: Module[] }
  | { kind: "lessons"; items: Lesson[] }
  | { kind: "assignments"; items: Assignment[] }
  | { kind: "resources"; items: Resource[] };

const CATALOG_META = {
  programs: {
    title: "Programs",
    description:
      "Explore available learning paths, modules, lessons, assignments, and resources.",
    placeholder: "Search Programs...",
    emptyTitle: "No Programs Found",
    emptyNoData: "No learning programs are available.",
  },
  modules: {
    title: "Modules",
    description: "Explore learning modules and study materials.",
    placeholder: "Search Modules...",
    emptyTitle: "No modules found",
    emptyNoData: "No learning modules are available.",
  },
  lessons: {
    title: "Lessons",
    description: "Explore lesson materials and study content.",
    placeholder: "Search Lessons...",
    emptyTitle: "No lessons found",
    emptyNoData: "No lessons are available.",
  },
  assignments: {
    title: "Assignments",
    description: "Explore assignments and challenges.",
    placeholder: "Search Assignments...",
    emptyTitle: "No assignments found",
    emptyNoData: "No assignments are available.",
  },
  resources: {
    title: "Resources",
    description: "Explore downloadable learning resources and assets.",
    placeholder: "Search Resources...",
    emptyTitle: "No resources found",
    emptyNoData: "No resources are available.",
  },
} as const;

function matchesQuery(fields: (string | undefined)[], query: string): boolean {
  if (!query) return true;
  return fields.some((field) => field?.toLowerCase().includes(query));
}

export default function CatalogView(props: CatalogViewProps) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "table">("grid");

  const meta = CATALOG_META[props.kind];
  const normalizedQuery = search.trim().toLowerCase();

  const filtered = useMemo(() => {
    switch (props.kind) {
      case "programs":
        return props.items.filter((item) =>
          matchesQuery([item.title, item.description], normalizedQuery),
        );
      case "modules":
        return props.items.filter((item) =>
          matchesQuery([item.title, item.description], normalizedQuery),
        );
      case "lessons":
        return props.items.filter((item) =>
          matchesQuery([item.title, item.description], normalizedQuery),
        );
      case "assignments":
        return props.items.filter((item) =>
          matchesQuery([item.title, item.description], normalizedQuery),
        );
      case "resources":
        return props.items.filter((item) =>
          matchesQuery(
            [
              item.title,
              item.description,
              item.type,
              item.programSlug,
              item.moduleSlug,
            ],
            normalizedQuery,
          ),
        );
    }
  }, [props, normalizedQuery]);

  const renderContent = () => {
    switch (props.kind) {
      case "programs": {
        const items = filtered as Program[];
        return view === "grid" ? (
          <ProgramGrid programs={items} />
        ) : (
          <ProgramTable programs={items} />
        );
      }
      case "modules": {
        const items = filtered as Module[];
        return view === "grid" ? (
          <ModuleGrid modules={items} />
        ) : (
          <ModuleTable modules={items} />
        );
      }
      case "lessons": {
        const items = filtered as Lesson[];
        return view === "grid" ? (
          <LessonGrid lessons={items} />
        ) : (
          <LessonTable lessons={items} />
        );
      }
      case "assignments": {
        const items = filtered as Assignment[];
        return view === "grid" ? (
          <AssignmentGrid assignments={items} />
        ) : (
          <AssignmentTable assignments={items} />
        );
      }
      case "resources": {
        const items = filtered as Resource[];
        return view === "grid" ? (
          <ResourceGrid resources={items} />
        ) : (
          <ResourceTable resources={items} />
        );
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <PageHeader
        title={meta.title}
        description={meta.description}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: meta.title }]}
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder={meta.placeholder}
          />
        </div>

        <ViewSwitcher view={view} onChange={setView} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={meta.emptyTitle}
          description={search ? "Try another keyword." : meta.emptyNoData}
        />
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      )}
    </motion.div>
  );
}
