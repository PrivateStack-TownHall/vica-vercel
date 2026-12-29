import CatalogView from "@/components/shared/CatalogView";
import { listResources } from "@/lib/content-lookup";

export default function ResourcesPage() {
  return <CatalogView kind="resources" items={listResources()} />;
}
