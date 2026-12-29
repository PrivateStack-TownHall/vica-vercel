"use client";

import { LayoutGrid, Table } from "lucide-react";
import { Button } from "@/components/ui/button";

type ViewMode = "grid" | "table";

interface ProgramViewSwitcherProps {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}

export default function ProgramViewSwitcher({
  view,
  onChange,
}: ProgramViewSwitcherProps) {
  return (
    <div className="hidden items-center gap-2 md:flex">
      <Button
        type="button"
        variant={view === "grid" ? "default" : "outline"}
        className={
          view === "grid"
            ? "bg-[#0d1b2a] text-white hover:bg-[#1b2d4a]"
            : "border-[#D9E2F2] bg-white text-slate-700 hover:bg-[#EDF2FF]"
        }
        onClick={() => onChange("grid")}
      >
        <LayoutGrid size={16} />
        Grid
      </Button>

      <Button
        type="button"
        variant={view === "table" ? "default" : "outline"}
        className={
          view === "table"
            ? "bg-[#0d1b2a] text-white hover:bg-[#1b2d4a]"
            : "border-[#D9E2F2] bg-white text-slate-700 hover:bg-[#EDF2FF]"
        }
        onClick={() => onChange("table")}
      >
        <Table size={16} />
        Table
      </Button>
    </div>
  );
}
