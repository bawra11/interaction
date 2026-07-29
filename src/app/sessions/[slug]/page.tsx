import { notFound } from "next/navigation";
import { ProgramDetail } from "@/components/ProgramDetail";
import { getActivePrograms, getProgramBySlug } from "@/lib/content-store";

export async function generateStaticParams() {
  const programs = await getActivePrograms("session");
  return programs.map((p) => ({ slug: p.slug }));
}

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug("session", slug);
  if (!program) notFound();
  return <ProgramDetail program={program} />;
}
