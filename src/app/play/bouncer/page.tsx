import type { Metadata } from "next";
import { Bouncer } from "@/features/bouncer";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("bouncer") };

export default function Page() {
  return <ToyPage slug="bouncer"><Bouncer /></ToyPage>;
}
