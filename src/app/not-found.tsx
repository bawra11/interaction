import Link from "next/link";
import { TopBar } from "@/features/site";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main className="khata" style={{ minHeight: "100svh", display: "grid", alignContent: "center", justifyItems: "start", gap: "2rem" }}>
        <h1 style={{ fontSize: "clamp(2.4rem, 8vw, 6rem)", maxWidth: "14ch" }}>This page doesn&apos;t exist. Much like your budget.</h1>
        <Link className="ticket" href="/play/">Play with something instead</Link>
      </main>
    </>
  );
}
