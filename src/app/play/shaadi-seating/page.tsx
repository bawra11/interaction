import type { Metadata } from "next";
import { ShaadiSeating } from "@/features/shaadi-seating";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("shaadi-seating") };

export default function Page() {
  return <ToyPage slug="shaadi-seating"><ShaadiSeating /></ToyPage>;
}
