import CatalogView from "@/components/shared/CatalogView";
import { listAssignments } from "@/lib/content-lookup";

export default function AssignmentsPage() {
  return <CatalogView kind="assignments" items={listAssignments()} />;
}
