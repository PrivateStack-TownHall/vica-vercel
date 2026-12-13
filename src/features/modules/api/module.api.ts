import { listModules } from "@/lib/content-lookup";
import type { Module } from "../types/module.type";

export async function getModules(): Promise<Module[]> {
  return listModules();
}
