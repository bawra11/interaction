import type { Metadata } from "next";
import Link from "next/link";
import { Contact } from "@/features/contact";
import { Word } from "@/features/remix";
import { ToyRoom } from "@/features/shelf";
import { TopBar } from "@/features/site";

export const metadata: Metadata = { title: "Play" };

export default function PlayPage() {
  return (
    <>
      <TopBar><Link href="/"><Word k="top.story">My life story</Word></Link></TopBar>
      <ToyRoom as="main" heading="h1" />
      <Contact />
    </>
  );
}
