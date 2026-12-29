"use client";

import Link from "next/link";

import { FolderOpen } from "lucide-react";

import { getModulePath } from "@/constants/routes";

interface ProgramModule {
  id: string;
  title: string;
  slug: string;
  programSlug: string;
}

interface ProgramModulesProps {
  modules: ProgramModule[];
}

export default function ProgramModules({ modules }: ProgramModulesProps) {
  return (
    <div
      className="
        grid
        grid-cols-2
        gap-3
        md:grid-cols-4
        xl:grid-cols-6
      "
    >
      {modules.map((module) => (
        <Link
          key={module.id}
          href={getModulePath(module.programSlug, module.slug)}
          className="
            block
            rounded-xl
            p-3
            transition-all
            hover:bg-[#EDF2FF]
          "
        >
          <FolderOpen size={64} className="mb-2 text-[#5477A6]" />

          <p className="text-sm font-medium">{module.title}</p>
        </Link>
      ))}
    </div>
  );
}
