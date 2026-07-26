import { notFound } from "next/navigation";
import { PROGRAMS } from "@/lib/data/seed";
import { ProgramDetail } from "@/components/ProgramDetail";

export function generateStaticParams() {
  return PROGRAMS.filter((p) => p.kind === "event").map((p) => ({ slug: p.slug }));
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = PROGRAMS.find((p) => p.kind === "event" && p.slug === slug && p.active);
  if (!program) notFound();
  return <ProgramDetail program={program} />;
}
