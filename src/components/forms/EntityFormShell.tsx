"use client";

import { Pencil, Trash2, X } from "lucide-react";

export type EntityFormMode = "view" | "edit";

export function EntityFormShell({
  mode,
  onModeChange,
  onSave,
  onDelete,
  saving,
  deleting,
  allowDelete = true,
  error,
  children,
}: {
  mode: EntityFormMode;
  onModeChange: (mode: EntityFormMode) => void;
  onSave: () => void;
  onDelete?: () => void;
  saving?: boolean;
  deleting?: boolean;
  allowDelete?: boolean;
  error?: string | null;
  children: React.ReactNode;
}) {
  const editable = mode === "edit";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          {editable ? "Editable" : "Read only"}
        </p>
        <div className="flex flex-wrap gap-2">
          {!editable ? (
            <button
              type="button"
              onClick={() => onModeChange("edit")}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border border-zinc-700 px-3 py-2 rounded-md hover:bg-white hover:text-black"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onModeChange("view")}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border border-zinc-800 px-3 py-2 rounded-md text-zinc-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest bg-white text-black px-3 py-2 rounded-md hover:bg-zinc-200 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </>
          )}
          {allowDelete && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border border-red-900/60 text-red-400 px-3 py-2 rounded-md hover:bg-red-500/10 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" /> {deleting ? "Deleting…" : "Delete"}
            </button>
          ) : null}
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      <fieldset disabled={!editable} className="space-y-4 disabled:opacity-90">
        {children}
      </fieldset>
    </div>
  );
}

export function Field({
  label,
  children,
  /** Use for controls with nested buttons/inputs (e.g. tag editors). */
  asDiv = false,
}: {
  label: string;
  children: React.ReactNode;
  asDiv?: boolean;
}) {
  const className = "block space-y-2";
  const caption = (
    <span className="text-[10px] uppercase tracking-widest text-zinc-500">{label}</span>
  );
  if (asDiv) {
    return (
      <div className={className}>
        {caption}
        {children}
      </div>
    );
  }
  return (
    <label className={className}>
      {caption}
      {children}
    </label>
  );
}

export const fieldClass =
  "w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 disabled:cursor-default disabled:border-zinc-900";
