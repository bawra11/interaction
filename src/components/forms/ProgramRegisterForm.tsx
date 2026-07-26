"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Program } from "@/lib/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function ProgramRegisterForm({
  program,
  onSuccess,
}: {
  program: Program;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", notes: "" });

  async function loadRazorpay() {
    if (window.Razorpay) return true;
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Razorpay"));
      document.body.appendChild(script);
    });
    return Boolean(window.Razorpay);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, program_id: program.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      if (data.skipPayment) {
        onSuccess?.();
        router.push(`/registration/success?id=${data.registrationId}`);
        return;
      }

      if (data.demoCheckout) {
        await fetch("/api/registrations/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationId: data.registrationId,
            razorpay_order_id: data.orderId,
            razorpay_payment_id: `demo_pay_${Date.now()}`,
            razorpay_signature: "demo",
            demo: true,
          }),
        });
        onSuccess?.();
        router.push(`/registration/success?id=${data.registrationId}`);
        return;
      }

      await loadRazorpay();
      const rzp = new window.Razorpay!({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "IVAF",
        description: program.title,
        order_id: data.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          await fetch("/api/registrations/confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ registrationId: data.registrationId, ...response }),
          });
          onSuccess?.();
          router.push(`/registration/success?id=${data.registrationId}`);
        },
        prefill: { name: form.full_name, email: form.email, contact: form.phone },
        theme: { color: "#18181b" },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p className="text-xs uppercase tracking-widest text-zinc-500">
        {program.price_inr === 0
          ? "Free registration — no payment required"
          : `Fee ₹${program.price_inr.toLocaleString("en-IN")} via Razorpay`}
      </p>

      {(
        [
          ["full_name", "Full name"],
          ["email", "Email"],
          ["phone", "Phone"],
        ] as const
      ).map(([key, label]) => (
        <div key={key}>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">{label}</label>
          <input
            required
            type={key === "email" ? "email" : "text"}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
      ))}

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Notes</label>
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
        />
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full px-8 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md disabled:opacity-50"
      >
        {loading
          ? "Please wait…"
          : program.price_inr === 0
            ? "Confirm free registration"
            : `Pay ₹${program.price_inr.toLocaleString("en-IN")}`}
      </button>
    </form>
  );
}
