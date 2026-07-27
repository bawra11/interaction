import { notFound } from "next/navigation";
import { getApplication, listApplications } from "@/lib/store";
import { DistinguishedMemberDetail } from "@/components/DistinguishedMemberDetail";

export async function generateStaticParams() {
  const apps = await listApplications();
  return apps.filter((a) => a.status === "certified").map((a) => ({ id: a.id }));
}

export default async function DistinguishedMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = await getApplication(id);
  if (!app || app.status !== "certified") notFound();

  return (
    <div className="pt-28 bg-black min-h-screen">
      <DistinguishedMemberDetail application={app} />
    </div>
  );
}
