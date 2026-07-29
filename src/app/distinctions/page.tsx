import { DistinctionsCatalog } from "@/components/DistinctionsCatalog";
import { getActiveDistinctionTypes } from "@/lib/content-store";

export default async function DistinctionsPage() {
  const types = await getActiveDistinctionTypes();
  return <DistinctionsCatalog types={types} />;
}
