import type { Metadata } from "next";
import { ReceiptPress } from "@/features/receipt-press";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("receipt-press") };

export default function Page() {
  return <ToyPage slug="receipt-press"><ReceiptPress /></ToyPage>;
}
