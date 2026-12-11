import Link from "next/link";
import { Word } from "@/features/remix";
import { TopBar } from "@/features/site";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main className="khata" style={{ minHeight: "100svh", display: "grid", alignContent: "center", justifyItems: "start", gap: "2rem" }}>
        <h1 style={{ fontSize: "clamp(2.4rem, 8vw, 6rem)", maxWidth: "14ch", lineHeight: 1.04 }}><Word k="lost.title">This page doesn&apos;t exist. Nobody has ever reported a bug in it.</Word></h1>
        <Link className="ticket" href="/play/"><Word k="lost.play">Play with something instead</Word></Link>
      </main>
    </>
  );
}
