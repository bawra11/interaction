"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Word } from "@/features/remix";
import { resetStory } from "./live";
import { START } from "./rides/garage";
import { setGarage } from "./rides/store";
import { stopRolling } from "./roll";

/** The link at the top: past the story while you're in it, back to the start of it once you're through. */
export function StoryLink() {
  const [past, setPast] = useState(false);

  useEffect(() => {
    // Over once the bottom of the story has gone above the middle of the screen.
    const watch = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: "-50% 0px 0px 0px" });
    watch.observe(document.getElementById("story")!);
    return () => watch.disconnect();
  }, []);

  const rewatch = (e: React.MouseEvent) => {
    e.preventDefault();
    stopRolling();
    setGarage({ driving: START, place: 0 });
    resetStory();
    history.replaceState(null, "", location.pathname); // or a reload would jump back down to the toys
    scrollTo({ top: 0, behavior: "instant" });
  };

  return past
    ? <Link href="#story" onClick={rewatch}><Word k="top.again">Rewatch my life story</Word></Link>
    : <Link href="#toys"><Word k="top.skip">Skip my life story (rude)</Word></Link>;
}
