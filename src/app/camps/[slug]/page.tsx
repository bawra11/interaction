import { notFound } from "next/navigation";
import { ProgramDetail } from "@/components/ProgramDetail";
import { getActivePrograms, getProgramBySlug } from "@/lib/content-store";

export async function generateStaticParams() {
  const programs = await getActivePrograms("camp");
  return programs.map((p) => ({ slug: p.slug }));
}

export default async function CampDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug("camp", slug);
  if (!program) notFound();
  return <ProgramDetail program={program} />;
}
