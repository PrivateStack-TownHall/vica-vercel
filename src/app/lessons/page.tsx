import CatalogView from "@/components/shared/CatalogView";
import { listLessons } from "@/lib/content-lookup";

export default function LessonsPage() {
  return <CatalogView kind="lessons" items={listLessons()} />;
}
