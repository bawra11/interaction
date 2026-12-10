import type { Metadata } from "next";
import { ToyPage, toyTitle } from "@/features/shelf";
import { TasteTest } from "@/features/taste-test";

export const metadata: Metadata = { title: toyTitle("taste-test") };

export default function Page() {
  return <ToyPage slug="taste-test"><TasteTest /></ToyPage>;
}
