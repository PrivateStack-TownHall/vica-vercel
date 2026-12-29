"use client";

import { memo } from "react";

import { getProgramPath } from "@/constants/routes";

import ProgramFolderCard from "./ProgramFolderCard";
import { Program } from "../types/program.type";

interface ProgramGridProps {
  programs: Program[];
}

function ProgramGrid({ programs }: ProgramGridProps) {
  return (
    <div
      className="
        grid
        gap-6
        grid-cols-2
        md:grid-cols-4
        xl:grid-cols-6
      "
    >
      {programs.map((program) => (
        <ProgramFolderCard
          key={program.id}
          title={program.title}
          href={getProgramPath(program.slug)}
        />
      ))}
    </div>
  );
}

export default memo(ProgramGrid);
