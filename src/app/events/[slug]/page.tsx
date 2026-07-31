import { notFound } from "next/navigation";
import { ProgramDetail } from "@/components/ProgramDetail";
import { getActivePrograms, getProgramBySlug } from "@/lib/content-store";

export async function generateStaticParams() {
  try {
    const programs = await getActivePrograms("event");
    return programs.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug("event", slug);
  if (!program) notFound();
  return <ProgramDetail program={program} />;
}
