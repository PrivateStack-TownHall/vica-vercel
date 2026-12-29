"use client";

import { memo } from "react";
import Link from "next/link";

import { motion } from "framer-motion";
import { FileText } from "lucide-react";

interface LessonCardProps {
  title: string;
  description: string;

  program: string;
  module: string;

  createdAt: string;

  href: string;
}

function LessonCard({
  title,
  program,
  module,
  href,
}: LessonCardProps) {
  return (
    <motion.div
      whileHover={{
        y: -4,
      }}
      whileTap={{
        scale: 0.98,
      }}
    >
      <Link
        href={href}
        className="
          block
          h-full
          rounded-2xl
          border
          border-[#D9E2F2]
          bg-white
          p-4
          transition-all
          hover:border-[#5477A6]
          hover:bg-[#EDF2FF]
        "
      >
        {/* Program */}
        <p
          className="
            mb-2
            text-[10px]
            font-semibold
            uppercase
            tracking-wider
            text-[#5477A6]
          "
        >
          {program}
        </p>

        {/* Icon */}
        <FileText size={40} className="mb-3 text-[#5477A6]" />

        {/* Title */}
        <h3
          className="
            mb-2
            line-clamp-2
            min-h-[40px]
            text-sm
            font-semibold
            text-[#0D1B2A]
          "
        >
          {title}
        </h3>

        {/* Module */}
        <p
          className="
            line-clamp-1
            text-xs
            text-slate-500
          "
        >
          {module}
        </p>
      </Link>
    </motion.div>
  );
}

export default memo(LessonCard);
