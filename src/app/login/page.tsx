"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormModals } from "@/components/FormModalsProvider";

function OpenLoginModal() {
  const params = useSearchParams();
  const router = useRouter();
  const { openLogin } = useFormModals();
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    openLogin(params.get("next") || "/dashboard", params.get("error") || undefined);
    router.replace("/");
  }, [openLogin, params, router]);

  return <div className="pt-32 text-center text-zinc-500">Opening sign in…</div>;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-zinc-500">Loading…</div>}>
      <OpenLoginModal />
    </Suspense>
  );
}
