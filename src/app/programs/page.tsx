import CatalogView from "@/components/shared/CatalogView";
import { listPrograms } from "@/lib/content-lookup";

export default function ProgramsPage() {
  return <CatalogView kind="programs" items={listPrograms()} />;
}
