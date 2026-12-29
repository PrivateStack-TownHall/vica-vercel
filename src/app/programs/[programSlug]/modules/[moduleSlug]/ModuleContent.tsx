"use client";

import dynamic from "next/dynamic";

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

const MarkdownViewer = dynamic(
  () => import("@/components/shared/MarkdownViewer"),
  {
    loading: () => (
      <div className="h-40 w-full animate-pulse rounded-xl bg-slate-100" />
    ),
  },
);

interface ModuleContentProps {
  module: Module;
  markdown?: string;
}

export default function ModuleContent({
  module,
  markdown,
}: ModuleContentProps) {
  const hasChildItems =
    (module.lessons?.length ?? 0) +
      (module.assignments?.length ?? 0) +
      (module.resources?.length ?? 0) >
    0;

  const showDirectMarkdown = !hasChildItems && Boolean(markdown);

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
      className="space-y-6"
    >
      <PageHeader
        title={showDirectMarkdown ? "" : module.title}
        description={showDirectMarkdown ? "" : (module.description ?? "")}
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

      {showDirectMarkdown && markdown ? (
        <MarkdownViewer content={markdown} basePath={module.githubPath} />
      ) : (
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

            {(module.resources ?? []).some((r) => Boolean(r.downloadUrl)) && (
              <div className="mt-6 flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2"
                  onClick={() => {
                    const downloadable = (module.resources ?? []).filter(
                      (resource): resource is typeof resource & {
                        downloadUrl: string;
                      } => Boolean(resource.downloadUrl),
                    );

                    downloadable.forEach((resource, index) => {
                      setTimeout(() => {
                        const link = document.createElement("a");
                        link.href = `/download?url=${encodeURIComponent(resource.downloadUrl)}`;
                        link.download = resource.title || "download";
                        link.style.display = "none";
                        document.body.appendChild(link);
                        link.click();
                        link.remove();
                      }, index * 250);
                    });
                  }}
                >
                  <Download className="h-4 w-4" />
                  Download All
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </motion.div>
  );
}
