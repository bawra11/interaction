"use client";

import { Loader2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";

type PendingButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  pending?: boolean;
  /** Shown instead of children while pending (spinner still appears). */
  pendingLabel?: React.ReactNode;
};

/** Button that shows a spinner and blocks re-clicks while `pending`. */
export function PendingButton({
  pending = false,
  pendingLabel,
  children,
  className = "",
  disabled,
  type = "button",
  ...rest
}: PendingButtonProps) {
  const busy = Boolean(pending);
  return (
    <button
      type={type}
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy}
      className={`inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:pointer-events-none ${className}`}
    >
      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden /> : null}
      {busy && pendingLabel != null ? pendingLabel : children}
    </button>
  );
}

/** Runs an async action one-at-a-time with a pending flag for button loaders. */
export function usePendingAction() {
  const [pending, setPending] = useState(false);
  const locked = useRef(false);

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | undefined> => {
    if (locked.current) return undefined;
    locked.current = true;
    setPending(true);
    try {
      return await action();
    } finally {
      locked.current = false;
      setPending(false);
    }
  }, []);

  return { pending, run };
}
