import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  AboutAccordionItem,
  CommunityMember,
  DistinctionType,
  FaqItem,
  GalleryItem,
  Program,
  SiteInfo,
} from "@/lib/types";

export type CatalogSnapshot = {
  version: string;
  fetchedAt: string;
  members: CommunityMember[];
  gallery: GalleryItem[];
  programs: Program[];
  distinctionTypes: DistinctionType[];
  faqs: FaqItem[];
  about: AboutAccordionItem[];
  site: SiteInfo;
};

interface CatalogDb extends DBSchema {
  meta: {
    key: string;
    value: { version: string; fetchedAt: string };
  };
  catalog: {
    key: "snapshot";
    value: CatalogSnapshot;
  };
}

const DB_NAME = "ivaf-catalog";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<CatalogDb>> | null = null;

function getDb() {
  if (typeof indexedDB === "undefined") {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB<CatalogDb>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
        if (!db.objectStoreNames.contains("catalog")) db.createObjectStore("catalog");
      },
    });
  }
  return dbPromise;
}

export async function readCatalogSnapshot(): Promise<CatalogSnapshot | null> {
  const db = await getDb();
  if (!db) return null;
  return (await db.get("catalog", "snapshot")) ?? null;
}

export async function writeCatalogSnapshot(snapshot: CatalogSnapshot) {
  const db = await getDb();
  if (!db) return;
  await db.put("catalog", snapshot, "snapshot");
  await db.put(
    "meta",
    { version: snapshot.version, fetchedAt: snapshot.fetchedAt },
    "version",
  );
}

export async function clearCatalogSnapshot() {
  const db = await getDb();
  if (!db) return;
  await db.clear("catalog");
  await db.clear("meta");
}
