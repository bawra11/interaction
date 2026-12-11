import type { Metadata } from "next";
import { CandyShop } from "@/features/candy-shop";
import { ToyPage, toyTitle } from "@/features/shelf";

export const metadata: Metadata = { title: toyTitle("candy-shop") };

export default function Page() {
  return <ToyPage slug="candy-shop"><CandyShop /></ToyPage>;
}
