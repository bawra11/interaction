import type { Metadata } from "next";
import { Roast } from "@/features/roast";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("roast") };

export default function Page() {
  return <ToyPage slug="roast"><Roast /></ToyPage>;
}
