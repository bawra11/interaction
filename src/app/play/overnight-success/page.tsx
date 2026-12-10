import type { Metadata } from "next";
import { OvernightSuccess } from "@/features/overnight-success";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("overnight-success") };

export default function Page() {
  return <ToyPage slug="overnight-success"><OvernightSuccess /></ToyPage>;
}
