"use client";

import { motion } from "framer-motion";
import { Download } from "lucide-react";

import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { getProgramPath, ROUTES } from "@/constants/routes";

import AssignmentGrid from "@/features/assignments/components/AssignmentGrid";
import LessonGrid from "@/features/lessons/components/LessonGrid";
import { Module } from "@/features/modules/types/module.type";
import ResourceGrid from "@/features/resources/components/ResourceGrid";

interface ModuleContentProps {
  module: Module;
}

export default function ModuleContent({ module }: ModuleContentProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      transition={{
        duration: 0.3,
      }}
      className="space-y-8"
    >
      <PageHeader
        title={module.title}
        description={module.description ?? ""}
        breadcrumbs={[
          {
            label: "Home",
            href: ROUTES.HOME,
          },
          {
            label: "Programs",
            href: ROUTES.PROGRAMS,
          },
          {
            label: module.programTitle ?? module.programSlug,
            href: getProgramPath(module.programSlug),
          },
          {
            label: module.title,
          },
        ]}
      />

      <Tabs defaultValue="assignments" className="w-full">
        <TabsList
          className="
            mb-6
            grid
            w-full
            grid-cols-3
          "
        >
          <TabsTrigger value="assignments">
            Assignments ({module.assignments?.length ?? 0})
          </TabsTrigger>

          <TabsTrigger value="lessons">
            Lessons ({module.lessons?.length ?? 0})
          </TabsTrigger>

          <TabsTrigger value="resources">
            Resources ({module.resources?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lessons">
          <LessonGrid lessons={module.lessons ?? []} />
        </TabsContent>

        <TabsContent value="assignments">
          <AssignmentGrid assignments={module.assignments ?? []} />
        </TabsContent>

        <TabsContent value="resources">
          <ResourceGrid resources={module.resources ?? []} />

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                module.resources?.forEach((resource, index) => {
                  if (!resource.downloadUrl) return;

                  setTimeout(() => {
                    window.open(resource.downloadUrl, "_blank");
                  }, index * 250);
                });
              }}
            >
              <Download className="h-4 w-4" />
              Download All
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
