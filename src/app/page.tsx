import { Contact } from "@/features/contact";
import { ToyRoom } from "@/features/shelf";
import { TopBar } from "@/features/site";
import { Story, StoryLink } from "@/features/story";

export default function Home() {
  return (
    <>
      <TopBar>
        <StoryLink />
      </TopBar>
      <Story />
      <ToyRoom />
      <Contact />
    </>
  );
}
