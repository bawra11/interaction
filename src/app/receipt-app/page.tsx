import type { Metadata } from "next";
import { ReceiptPress } from "@/features/receipt-press";

/** What the Android app shows: the same toy, without the rest of the site around it. */
export const metadata: Metadata = { title: "Receipt Press", robots: { index: false } };

export default function Page() {
  return <main><ReceiptPress /></main>;
}
