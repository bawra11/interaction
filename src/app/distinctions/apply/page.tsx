"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useFormModals } from "@/components/FormModalsProvider";

function OpenApplyModal() {
  const params = useSearchParams();
  const router = useRouter();
  const { openDistinctionApply } = useFormModals();
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    const type = params.get("type") ?? undefined;
    openDistinctionApply(type);
    router.replace("/distinctions");
  }, [openDistinctionApply, params, router]);

  return <div className="pt-32 text-center text-zinc-500">Opening application…</div>;
}

export default function DistinctionApplyPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-zinc-500">Loading…</div>}>
      <OpenApplyModal />
    </Suspense>
  );
}
