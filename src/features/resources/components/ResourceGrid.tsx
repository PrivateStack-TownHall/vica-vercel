"use client";

import { memo } from "react";

import { getResourcePath } from "@/constants/routes";

import { Resource } from "../types/resource.type";

import ResourceCard from "./ResourceCard";

interface ResourceGridProps {
  resources: Resource[];
}

function ResourceGrid({ resources }: ResourceGridProps) {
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
      {resources.map((resource) => (
        <ResourceCard
          key={resource.id}
          title={resource.title}
          description={resource.description}
          program={resource.programSlug}
          module={resource.moduleSlug}
          type={resource.type}
          size={resource.size}
          downloadUrl={resource.downloadUrl}
          href={getResourcePath(
            resource.programSlug,
            resource.moduleSlug,
            resource.slug,
          )}
        />
      ))}
    </div>
  );
}

export default memo(ResourceGrid);
