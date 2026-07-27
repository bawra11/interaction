"use client";

import { useRef, useState } from "react";
import { GripVertical, LayoutGrid, List, Pencil } from "lucide-react";

export type ContentViewMode = "list" | "grid";

type SortableItem = { id: string };

export function ViewModeToggle({
  view,
  onChange,
}: {
  view: ContentViewMode;
  onChange: (view: ContentViewMode) => void;
}) {
  return (
    <div className="inline-flex rounded-md border border-zinc-800 overflow-hidden">
      <button
        type="button"
        onClick={() => onChange("list")}
        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-widest ${
          view === "list" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
        }`}
        aria-pressed={view === "list"}
      >
        <List className="w-3.5 h-3.5" /> List
      </button>
      <button
        type="button"
        onClick={() => onChange("grid")}
        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-widest border-l border-zinc-800 ${
          view === "grid" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
        }`}
        aria-pressed={view === "grid"}
      >
        <LayoutGrid className="w-3.5 h-3.5" /> Grid
      </button>
    </div>
  );
}

function reorder<T extends SortableItem>(items: T[], fromId: string, toId: string): T[] {
  if (fromId === toId) return items;
  const next = [...items];
  const from = next.findIndex((i) => i.id === fromId);
  const to = next.findIndex((i) => i.id === toId);
  if (from < 0 || to < 0) return items;
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function SortableContentBoard<T extends SortableItem>({
  items,
  view,
  onReorder,
  reordering = false,
  renderList,
  renderGrid,
  onEdit,
}: {
  items: T[];
  view: ContentViewMode;
  onReorder: (orderedIds: string[]) => void | Promise<void>;
  reordering?: boolean;
  renderList: (item: T) => React.ReactNode;
  renderGrid: (item: T) => React.ReactNode;
  onEdit: (item: T) => void;
}) {
  const dragId = useRef<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [local, setLocal] = useState<T[] | null>(null);
  const display = local ?? items;

  function onDragStart(id: string) {
    dragId.current = id;
  }

  function onDragOver(e: React.DragEvent, id: string) {
    e.preventDefault();
    if (!dragId.current || dragId.current === id) return;
    setOverId(id);
    setLocal((prev) => reorder(prev ?? items, dragId.current!, id));
  }

  async function onDragEnd() {
    const ordered = local ?? items;
    dragId.current = null;
    setOverId(null);
    setLocal(null);
    const ids = ordered.map((i) => i.id);
    const unchanged = ids.every((id, i) => items[i]?.id === id);
    if (!unchanged) await onReorder(ids);
  }

  function rowClass(id: string) {
    const active = selectedId === id || overId === id;
    return [
      "border rounded-xl transition-colors",
      active
        ? "border-zinc-600 bg-zinc-800"
        : "border-zinc-800 bg-zinc-900/70 hover:bg-zinc-800/80 hover:border-zinc-700 focus-within:bg-zinc-800 focus-within:border-zinc-600",
    ].join(" ");
  }

  if (display.length === 0) {
    return <p className="text-zinc-600 text-sm">No items yet.</p>;
  }

  return (
    <div className={reordering ? "opacity-70 pointer-events-none" : undefined}>
      <p className="text-xs text-zinc-600 mb-3">
        Drag the handle to reorder. Order is screen UI data and persists for this collection.
      </p>
      {view === "list" ? (
        <div className="space-y-2">
          {display.map((item) => (
            <div
              key={item.id}
              onDragOver={(e) => onDragOver(e, item.id)}
              onDrop={onDragEnd}
              onClick={() => setSelectedId(item.id)}
              onFocusCapture={() => setSelectedId(item.id)}
              className={`flex items-stretch gap-2 ${rowClass(item.id)}`}
            >
              <button
                type="button"
                draggable
                onDragStart={() => onDragStart(item.id)}
                onDragEnd={() => void onDragEnd()}
                className="px-3 text-zinc-500 hover:text-white cursor-grab active:cursor-grabbing shrink-0"
                aria-label="Drag to reorder"
              >
                <GripVertical className="w-4 h-4" />
              </button>
              <div className="min-w-0 flex-1 py-3 pr-2">{renderList(item)}</div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  onEdit(item);
                }}
                className="self-center mr-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest border border-zinc-700 px-3 py-2 rounded-md hover:bg-white hover:text-black shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {display.map((item) => (
            <div
              key={item.id}
              onDragOver={(e) => onDragOver(e, item.id)}
              onDrop={onDragEnd}
              onClick={() => setSelectedId(item.id)}
              onFocusCapture={() => setSelectedId(item.id)}
              className={`relative p-3 ${rowClass(item.id)}`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <button
                  type="button"
                  draggable
                  onDragStart={() => onDragStart(item.id)}
                  onDragEnd={() => void onDragEnd()}
                  className="text-zinc-500 hover:text-white cursor-grab active:cursor-grabbing"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    onEdit(item);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest border border-zinc-700 px-2.5 py-1.5 rounded-md hover:bg-white hover:text-black"
                >
                  <Pencil className="w-3 h-3" /> Edit
                </button>
              </div>
              {renderGrid(item)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
