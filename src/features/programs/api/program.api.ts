import { listPrograms } from "@/lib/content-lookup";
import type { Program } from "../types/program.type";

export async function getPrograms(): Promise<Program[]> {
  return listPrograms();
}
