"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROGRAMS } from "@/lib/data/seed";
import { useFormModals } from "@/components/FormModalsProvider";

export function OpenRegisterButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { openRegister } = useFormModals();
  return (
    <button type="button" onClick={() => openRegister()} className={className}>
      {children}
    </button>
  );
}

export function OpenDistinctionApplyButton({
  className,
  typeSlug,
  children,
}: {
  className?: string;
  typeSlug?: string;
  children: React.ReactNode;
}) {
  const { openDistinctionApply } = useFormModals();
  return (
    <button type="button" onClick={() => openDistinctionApply(typeSlug)} className={className}>
      {children}
    </button>
  );
}

export function OpenProgramRegisterButton({
  slug,
  className,
  children,
}: {
  slug: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { openProgramRegister } = useFormModals();
  const program = PROGRAMS.find((p) => p.slug === slug);
  if (!program) return null;
  return (
    <button type="button" onClick={() => openProgramRegister(program)} className={className}>
      {children}
    </button>
  );
}

/** Landing CTA — goes to course page where register + payment form is always visible. */
export function EnrollNowButton({ slug }: { slug: string }) {
  const program = PROGRAMS.find((p) => p.slug === slug);
  if (!program) return null;
  const href =
    program.kind === "course"
      ? `/courses/${program.slug}#register`
      : program.kind === "event"
        ? `/events/${program.slug}#register`
        : `/camps/${program.slug}#register`;

  return (
    <Link
      href={href}
      className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
    >
      Enroll Now <ArrowRight className="ml-2 w-4 h-4" />
    </Link>
  );
}
