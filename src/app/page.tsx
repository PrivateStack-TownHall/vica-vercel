"use client";

import Link from "next/link";

import { motion } from "framer-motion";

import { Folder, FileText, ClipboardCheck, Package } from "lucide-react";

import {
  getAssignmentPath,
  getLessonPath,
  getProgramPath,
  getResourcePath,
  ROUTES,
} from "@/constants/routes";
import { data } from "@/lib/data";

import Hero from "@/features/home/components/Hero";
import Section from "@/features/home/components/Section";

const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

export default function HomePage() {
  const programs = data.programs.slice(0, 12);
  const lessons = data.lessons.slice(0, 8);
  const assignments = data.assignments.slice(0, 8);
  const resources = data.resources.slice(0, 8);

  return (
    <motion.div initial="hidden" animate="visible" className="space-y-5">
      <motion.div
        variants={sectionVariants}
        transition={{
          duration: 0.35,
        }}
      >
        <Hero />
      </motion.div>

      <motion.div
        variants={sectionVariants}
        transition={{
          delay: 0.08,
          duration: 0.35,
        }}
      >
        <Section title="Programs" seeAllHref={ROUTES.PROGRAMS}>
          <div
            className="
              grid
              grid-cols-2
              gap-1.5
              md:grid-cols-5
              xl:grid-cols-6
            "
          >
            {programs.map((program, index) => (
              <motion.div
                key={program.id}
                initial={{
                  opacity: 0,
                  scale: 0.95,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  delay: 0.1 + index * 0.025,
                }}
                whileHover={{
                  scale: 1.04,
                }}
                whileTap={{
                  scale: 0.97,
                }}
              >
                <Link
                  href={getProgramPath(program.slug)}
                  className="
                    flex
                    flex-col
                    items-center
                    rounded-xl
                    p-1.5
                    transition-all
                    hover:bg-[#DCE7FF]
                  "
                >
                  <Folder
                    size={52}
                    className="
                      mb-1
                      text-[#5477A6]
                    "
                  />

                  <h3
                    className="
                      line-clamp-2
                      text-center
                      text-xs
                      font-medium
                      text-slate-700
                      md:text-sm
                    "
                  >
                    {program.title}
                  </h3>
                </Link>
              </motion.div>
            ))}
          </div>
        </Section>
      </motion.div>

      <motion.div
        variants={sectionVariants}
        transition={{
          delay: 0.14,
          duration: 0.35,
        }}
      >
        <Section title="Latest Lessons" seeAllHref={ROUTES.LESSONS}>
          <div
            className="
              grid
              grid-cols-1
              gap-1.5
              md:grid-cols-2
            "
          >
            {lessons.map((lesson, index) => (
              <motion.div
                key={lesson.id}
                initial={{
                  opacity: 0,
                  x: -8,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: 0.16 + index * 0.025,
                }}
                whileHover={{
                  x: 4,
                }}
              >
                <Link
                  href={getLessonPath(
                    lesson.programSlug,
                    lesson.moduleSlug,
                    lesson.slug,
                  )}
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    p-2
                    transition-all
                    hover:bg-[#DCE7FF]
                  "
                >
                  <FileText
                    size={28}
                    className="
                      shrink-0
                      text-[#5477A6]
                    "
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0D1B2A]">
                      {lesson.title}
                    </p>

                    <p
                      className="
                        truncate
                        text-xs
                        text-slate-500
                      "
                    >
                      Lesson
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </Section>
      </motion.div>

      <motion.div
        variants={sectionVariants}
        transition={{
          delay: 0.2,
          duration: 0.35,
        }}
      >
        <Section title="Latest Assignments" seeAllHref={ROUTES.ASSIGNMENTS}>
          <div
            className="
              grid
              grid-cols-1
              gap-1.5
              md:grid-cols-2
            "
          >
            {assignments.map((assignment, index) => (
              <motion.div
                key={assignment.id}
                initial={{
                  opacity: 0,
                  x: -8,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: 0.22 + index * 0.025,
                }}
                whileHover={{
                  x: 4,
                }}
              >
                <Link
                  href={getAssignmentPath(
                    assignment.programSlug,
                    assignment.moduleSlug,
                    assignment.slug,
                  )}
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    p-2
                    transition-all
                    hover:bg-[#DCE7FF]
                  "
                >
                  <ClipboardCheck
                    size={28}
                    className="
                      shrink-0
                      text-[#5477A6]
                    "
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0D1B2A]">
                      {assignment.title}
                    </p>

                    <p
                      className="
                        truncate
                        text-xs
                        text-slate-500
                      "
                    >
                      Assignment
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </Section>
      </motion.div>

      <motion.div
        variants={sectionVariants}
        transition={{
          delay: 0.26,
          duration: 0.35,
        }}
      >
        <Section title="Latest Resources" seeAllHref={ROUTES.RESOURCES}>
          {resources.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#D9E2F2] bg-white/60 px-4 py-3 text-xs text-slate-500">
              No downloadable resources available yet.
            </p>
          ) : (
            <div
              className="
                grid
                grid-cols-1
                gap-1.5
                md:grid-cols-2
              "
            >
              {resources.map((resource, index) => (
                <motion.div
                  key={resource.id}
                  initial={{
                    opacity: 0,
                    x: -8,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: 0.28 + index * 0.025,
                  }}
                  whileHover={{
                    x: 4,
                  }}
                >
                  <Link
                    href={getResourcePath(
                      resource.programSlug,
                      resource.moduleSlug,
                      resource.slug,
                    )}
                    className="
                      flex
                      items-center
                      gap-3
                      rounded-xl
                      p-2
                      transition-all
                      hover:bg-[#DCE7FF]
                    "
                  >
                    <Package
                      size={28}
                      className="
                        shrink-0
                        text-[#5477A6]
                      "
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#0D1B2A]">
                        {resource.title}
                      </p>

                      <p
                        className="
                          truncate
                          text-xs
                          text-slate-500
                        "
                      >
                        {resource.moduleSlug}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </Section>
      </motion.div>
    </motion.div>
  );
}
