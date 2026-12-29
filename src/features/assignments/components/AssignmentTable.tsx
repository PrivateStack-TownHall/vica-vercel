"use client";

import { memo } from "react";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ClipboardList } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { getAssignmentPath } from "@/constants/routes";

import { Assignment } from "../types/assignment.type";

interface AssignmentTableProps {
  assignments: Assignment[];
}

const MotionTableRow = motion.create(TableRow);

function AssignmentTable({ assignments }: AssignmentTableProps) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-2xl border border-[#D9E2F2] bg-white shadow-sm"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[#F8FAFF] hover:bg-[#F8FAFF]">
            <TableHead className="h-14 font-semibold text-[#0D1B2A]">
              Assignment
            </TableHead>

            <TableHead className="font-semibold text-[#0D1B2A]">
              Program
            </TableHead>

            <TableHead className="font-semibold text-[#0D1B2A]">
              Module
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {assignments.map((assignment, index) => (
            <MotionTableRow
              key={assignment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: Math.min(index * 0.02, 0.25),
                duration: 0.25,
              }}
              onClick={() =>
                router.push(
                  getAssignmentPath(
                    assignment.programSlug,
                    assignment.moduleSlug,
                    assignment.slug,
                  ),
                )
              }
              className="cursor-pointer transition-colors duration-200 hover:bg-[#EDF2FF]"
            >
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDF2FF]">
                    <ClipboardList size={20} className="text-[#5477A6]" />
                  </div>

                  <div>
                    <p className="font-semibold text-[#0D1B2A]">
                      {assignment.title}
                    </p>

                    <p className="text-xs text-slate-500">Assignment</p>
                  </div>
                </div>
              </TableCell>

              <TableCell>
                <Badge
                  variant="outline"
                  className="border-[#5477A6] bg-[#EDF2FF] text-[#5477A6]"
                >
                  {assignment.programTitle ?? assignment.programSlug ?? "-"}
                </Badge>
              </TableCell>

              <TableCell className="text-slate-700">
                {assignment.moduleTitle ?? assignment.moduleSlug ?? "-"}
              </TableCell>
            </MotionTableRow>
          ))}
        </TableBody>
      </Table>
    </motion.div>
  );
}

export default memo(AssignmentTable);
