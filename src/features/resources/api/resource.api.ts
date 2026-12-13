import { listResources } from "@/lib/content-lookup";
import type { Resource } from "../types/resource.type";

export async function getResources(): Promise<Resource[]> {
  return listResources();
}
