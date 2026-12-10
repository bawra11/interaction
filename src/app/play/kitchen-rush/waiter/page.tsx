import type { Metadata } from "next";
import { Waiter } from "@/features/kitchen-rush";

export const metadata: Metadata = { title: "Waiter" };

export default function Page() {
  return <Waiter />;
}
