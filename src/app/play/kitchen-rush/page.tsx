import type { Metadata } from "next";
import { KitchenRush } from "@/features/kitchen-rush";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("kitchen-rush") };

export default function Page() {
  return <ToyPage slug="kitchen-rush"><KitchenRush /></ToyPage>;
}
