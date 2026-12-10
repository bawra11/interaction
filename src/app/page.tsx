import { Contact } from "@/features/contact";
import { Word } from "@/features/remix";
import { ToyRoom } from "@/features/shelf";
import { TopBar } from "@/features/site";
import { Story } from "@/features/story";

export default function Home() {
  return (
    <>
      <TopBar>
        <a href="#toys"><Word k="top.skip">Skip my life story (rude)</Word></a>
      </TopBar>
      <Story />
      <ToyRoom />
      <Contact />
    </>
  );
}
