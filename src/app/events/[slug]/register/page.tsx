"use client";

import { useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { PROGRAMS } from "@/lib/data/seed";
import { useFormModals } from "@/components/FormModalsProvider";

export default function ProgramRegisterPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { openProgramRegister } = useFormModals();
  const opened = useRef(false);
  const program = PROGRAMS.find((p) => p.slug === params.slug);

  useEffect(() => {
    if (!program || opened.current) return;
    opened.current = true;
    openProgramRegister(program);
    const base =
      program.kind === "course" ? "/courses" : program.kind === "event" ? "/events" : "/camps";
    router.replace(base);
  }, [openProgramRegister, program, router]);

  if (!program) {
    return <div className="pt-32 text-center text-zinc-500">Program not found.</div>;
  }

  return <div className="pt-32 text-center text-zinc-500">Opening registration…</div>;
}
