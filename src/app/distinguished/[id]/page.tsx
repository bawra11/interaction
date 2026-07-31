import { notFound } from "next/navigation";
import { getApplication, listApplications } from "@/lib/store";
import { DistinguishedMemberDetail } from "@/components/DistinguishedMemberDetail";
import { getDistinctionTypeById } from "@/lib/content-store";

export async function generateStaticParams() {
  try {
    const apps = await listApplications();
    return apps.filter((a) => a.status === "certified").map((a) => ({ id: a.id }));
  } catch {
    return [];
  }
}

export default async function DistinguishedMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = await getApplication(id);
  if (!app || app.status !== "certified") notFound();
  const distinctionType = await getDistinctionTypeById(app.distinction_type_id);

  return (
    <div className="pt-28 bg-black min-h-screen">
      <DistinguishedMemberDetail application={app} distinctionType={distinctionType} />
    </div>
  );
}
