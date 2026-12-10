import type { Metadata } from "next";
import { RuinMyDesign } from "@/features/ruin-my-design";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("ruin-my-design") };

export default function Page() {
  return <ToyPage slug="ruin-my-design"><RuinMyDesign /></ToyPage>;
}
