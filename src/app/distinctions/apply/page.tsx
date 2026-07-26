"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormModals } from "@/components/FormModalsProvider";

function OpenApplyModal() {
  const params = useSearchParams();
  const router = useRouter();
  const { openDistinctionApply } = useFormModals();

  useEffect(() => {
    openDistinctionApply(params.get("type") ?? undefined);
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
