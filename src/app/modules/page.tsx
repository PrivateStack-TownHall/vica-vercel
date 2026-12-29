import CatalogView from "@/components/shared/CatalogView";
import { listModules } from "@/lib/content-lookup";

export default function ModulesPage() {
  return <CatalogView kind="modules" items={listModules()} />;
}
