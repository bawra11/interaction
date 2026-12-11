import type { Metadata } from "next";
import { Biryani } from "@/features/biryani";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("biryani") };

export default function Page() {
  return <ToyPage slug="biryani"><Biryani /></ToyPage>;
}
