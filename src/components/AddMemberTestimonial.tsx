"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { PendingButton } from "@/components/PendingButton";

type ExistingTestimonial = { id: string; quote: string };

export function AddMemberTestimonial({
  memberId,
  memberName,
}: {
  memberId: string;
  memberName: string;
}) {
  const { user, hasLinkedMember, loading } = useAuth();
  const [ownMemberId, setOwnMemberId] = useState<string | null>(null);
  const [existing, setExisting] = useState<ExistingTestimonial | null>(null);
  const [quote, setQuote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !hasLinkedMember) {
      setOwnMemberId(null);
      setExisting(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/members/testimonials?member_id=${encodeURIComponent(memberId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setOwnMemberId((data.author_member_id as string | null) ?? null);
        const mine = (data.mine as ExistingTestimonial | null) ?? null;
        setExisting(mine);
        if (mine?.quote) setQuote(mine.quote);
      })
      .catch(() => {
        if (!cancelled) {
          setOwnMemberId(null);
          setExisting(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user, hasLinkedMember, memberId]);

  if (loading) return null;
  if (ownMemberId && ownMemberId === memberId) return null;

  if (!user) {
    return (
      <p className="text-sm text-zinc-500">
        <Link href="/login" className="underline hover:text-white">
          Sign in
        </Link>{" "}
        as a member to leave a testimonial for {memberName}.
      </p>
    );
  }
  if (!hasLinkedMember) {
    return (
      <p className="text-sm text-zinc-500">
        <Link href="/dashboard" className="underline hover:text-white">
          Claim a username on Profile
        </Link>{" "}
        before leaving a testimonial.
      </p>
    );
  }

  async function submit() {
    setPending(true);
    setError(null);
    setDone(null);
    try {
      const res = await fetch("/api/members/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: memberId, quote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit testimonial");
      setExisting({ id: data.id as string, quote: quote.trim() });
      setDone(
        data.updated
          ? "Your testimonial was updated. You can only leave one for this member."
          : (data.message as string) || "Submitted.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit testimonial");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-zinc-800 bg-white/[0.03] p-4">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          {existing ? "Your testimonial" : "Leave a testimonial"}
        </p>
        <p className="text-[10px] text-zinc-600">
          One testimonial per member — you can edit your quote anytime.
        </p>
      </div>
      <textarea
        value={quote}
        onChange={(e) => setQuote(e.target.value)}
        rows={3}
        maxLength={600}
        placeholder={`A short note about ${memberName}…`}
        className="w-full rounded-md border border-zinc-800 bg-black px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
      />
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {done ? <p className="text-sm text-zinc-400">{done}</p> : null}
      <PendingButton
        type="button"
        pending={pending}
        disabled={pending || quote.trim().length < 8}
        onClick={() => void submit()}
        className="text-xs uppercase tracking-widest text-zinc-300 hover:text-white disabled:opacity-40"
      >
        {existing ? "Update" : "Submit"}
      </PendingButton>
    </div>
  );
}
