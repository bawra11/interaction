import type { Metadata } from "next";
import { PrettyMenu } from "@/features/pretty-menu";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("pretty-menu") };

export default function Page() {
  return <ToyPage slug="pretty-menu"><PrettyMenu /></ToyPage>;
}
