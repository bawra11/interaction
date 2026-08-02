"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CatalogSnapshot } from "@/lib/local-db";
import { clearCatalogSnapshot, readCatalogSnapshot, writeCatalogSnapshot } from "@/lib/local-db";

type CatalogStatus = "loading" | "ready" | "error";

type CatalogApi = {
  status: CatalogStatus;
  error: string | null;
  catalog: CatalogSnapshot | null;
  refresh: (force?: boolean) => Promise<void>;
  invalidate: () => Promise<void>;
};

const CatalogContext = createContext<CatalogApi | null>(null);

async function fetchCatalog(): Promise<CatalogSnapshot> {
  const res = await fetch("/api/catalog", { cache: "no-store" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to load catalog");
  return json as CatalogSnapshot;
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<CatalogStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogSnapshot | null>(null);

  const refresh = useCallback(async (force = false) => {
    setStatus("loading");
    setError(null);
    try {
      if (!force) {
        const cached = await readCatalogSnapshot();
        if (cached) {
          setCatalog(cached);
          setStatus("ready");
          // Soft revalidate in background
          void fetchCatalog()
            .then(async (fresh) => {
              if (fresh.version !== cached.version) {
                await writeCatalogSnapshot(fresh);
                setCatalog(fresh);
              }
            })
            .catch(() => undefined);
          return;
        }
      }

      const fresh = await fetchCatalog();
      await writeCatalogSnapshot(fresh);
      setCatalog(fresh);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Catalog load failed");
      setStatus("error");
    }
  }, []);

  const invalidate = useCallback(async () => {
    await clearCatalogSnapshot();
    await refresh(true);
  }, [refresh]);

  useEffect(() => {
    void refresh(false);
  }, [refresh]);

  useEffect(() => {
    function onInvalidate() {
      void invalidate();
    }
    window.addEventListener("ivaf:catalog-invalidate", onInvalidate);
    return () => window.removeEventListener("ivaf:catalog-invalidate", onInvalidate);
  }, [invalidate]);

  const value = useMemo(
    () => ({ status, error, catalog, refresh, invalidate }),
    [status, error, catalog, refresh, invalidate],
  );

  return (
    <CatalogContext.Provider value={value}>
      {status === "loading" && !catalog ? (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-atmosphere text-white">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[color-mix(in_srgb,var(--brand-green)_40%,transparent)] border-t-white" />
          <p className="text-xs uppercase tracking-widest text-zinc-400">Loading catalog…</p>
        </div>
      ) : null}
      {status === "error" && !catalog ? (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-atmosphere px-6 text-center text-white">
          <p className="text-sm text-zinc-300">{error}</p>
          <button
            type="button"
            onClick={() => void refresh(true)}
            className="btn-brand rounded-md px-4 py-2 text-xs uppercase tracking-widest"
          >
            Retry
          </button>
        </div>
      ) : null}
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within CatalogProvider");
  return ctx;
}

/** Safe when CatalogProvider is absent (e.g. isolated forms). */
export function useOptionalCatalog() {
  return useContext(CatalogContext);
}
