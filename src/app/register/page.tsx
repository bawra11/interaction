"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useFormModals } from "@/components/FormModalsProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { openRegister } = useFormModals();
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    openRegister();
    router.replace("/");
  }, [openRegister, router]);

  return <div className="pt-32 text-center text-zinc-500">Opening registration…</div>;
}
