"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isValidMemberUsername, normalizeMemberUsername } from "@/lib/types";
import { PendingButton } from "@/components/PendingButton";

export function UsernameEditor({
  username,
  onSaved,
}: {
  username: string | null;
  /** When set, called after a successful save instead of navigating away. */
  onSaved?: (username: string) => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(!username);
  const [value, setValue] = useState(username ?? "");
  const [status, setStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid">(
    "idle",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(username ?? "");
    setEditing(!username);
  }, [username]);

  useEffect(() => {
    if (!editing) return;
    if (username && value === username) {
      setStatus("available");
      return;
    }
    if (!isValidMemberUsername(value)) {
      setStatus("invalid");
      return;
    }

    setStatus("checking");
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/members/username?username=${encodeURIComponent(value)}`, {
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data) => setStatus(data.available ? "available" : "taken"))
        .catch((err) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setStatus("idle");
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [editing, username, value]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch("/api/members/me/username", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: value }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not update username");
      return;
    }
    if (onSaved) {
      onSaved(data.username);
      setEditing(false);
      return;
    }
    router.push(data.profileUrl);
    router.refresh();
  }

  if (!editing && username) {
    return (
      <div className="mt-2 flex items-center gap-3">
        <p className="text-sm text-zinc-500">@{username}</p>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-[10px] uppercase tracking-widest text-zinc-500 underline hover:text-white"
        >
          Change username
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="mt-3 max-w-sm space-y-2">
      <div className="flex items-center rounded-md border border-zinc-700 bg-black">
        <span className="pl-3 text-zinc-600">@</span>
        <input
          required
          minLength={3}
          maxLength={30}
          autoFocus
          value={value}
          onChange={(e) => setValue(normalizeMemberUsername(e.target.value))}
          className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none"
          placeholder="your_username"
        />
      </div>
      <p className="text-xs text-zinc-500">
        {status === "checking"
          ? "Checking availability…"
          : status === "available"
            ? "Username is available"
            : status === "taken"
              ? "That username is already taken"
              : "Use 3–30 lowercase letters, numbers, or underscores"}
      </p>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
      <div className="flex gap-2">
        <PendingButton
          type="submit"
          pending={saving}
          pendingLabel="Saving…"
          disabled={status !== "available"}
          className="rounded-md bg-white px-3 py-2 text-xs font-bold uppercase tracking-widest text-black"
        >
          {username ? "Save" : "Claim username"}
        </PendingButton>
        {username ? (
          <PendingButton
            type="button"
            disabled={saving}
            onClick={() => {
              setValue(username);
              setEditing(false);
              setError(null);
            }}
            className="rounded-md border border-zinc-700 px-3 py-2 text-xs uppercase tracking-widest"
          >
            Cancel
          </PendingButton>
        ) : null}
      </div>
    </form>
  );
}
