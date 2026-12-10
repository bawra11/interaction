import { Contact } from "@/features/contact";
import { TopBar } from "@/features/site";

export default function Home() {
  return (
    <>
      <TopBar />
      <main style={{ minHeight: "100svh" }} />
      <Contact />
    </>
  );
}
