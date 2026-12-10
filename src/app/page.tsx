import Link from "next/link";
import { Contact } from "@/features/contact";
import { Word } from "@/features/remix";
import { TopBar } from "@/features/site";
import { Story } from "@/features/story";

export default function Home() {
  return (
    <>
      <TopBar>
        <Link href="/play/"><Word k="top.skip">Skip my life story (rude)</Word></Link>
      </TopBar>
      <Story />
      <Contact />
    </>
  );
}
