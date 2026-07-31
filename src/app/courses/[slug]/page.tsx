import { notFound } from "next/navigation";
import { ProgramDetail } from "@/components/ProgramDetail";
import { getActivePrograms, getProgramBySlug } from "@/lib/content-store";

export async function generateStaticParams() {
  try {
    const programs = await getActivePrograms("course");
    return programs.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug("course", slug);
  if (!program) notFound();
  return <ProgramDetail program={program} />;
}
