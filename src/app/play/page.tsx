import type { Metadata } from "next";
import { Contact } from "@/features/contact";
import { ToyRoom } from "@/features/shelf";
import { TopBar } from "@/features/site";

export const metadata: Metadata = { title: "Play" };

export default function PlayPage() {
  return (
    <>
      <TopBar />
      <ToyRoom as="main" heading="h1" />
      <Contact />
    </>
  );
}
