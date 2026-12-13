import { useQuery } from "@tanstack/react-query";

import { findResource } from "@/lib/content-lookup";

export function useResourceDownload(
  programSlug: string,
  moduleSlug: string,
  resourceSlug: string,
) {
  return useQuery({
    queryKey: ["resource-download", programSlug, moduleSlug, resourceSlug],

    queryFn: async () => {
      const resource = findResource(programSlug, moduleSlug, resourceSlug);
      return resource?.downloadUrl || "";
    },

    enabled: Boolean(programSlug && moduleSlug && resourceSlug),
  });
}
