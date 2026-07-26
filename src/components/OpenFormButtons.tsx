"use client";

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

/** Instant modal — avoids slow page navigations in local dev */
export function EnrollNowButton({ slug }: { slug: string }) {
  return (
    <OpenProgramRegisterButton
      slug={slug}
      className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold tracking-widest uppercase rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
    >
      Enroll Now <ArrowRight className="ml-2 w-4 h-4" />
    </OpenProgramRegisterButton>
  );
}
