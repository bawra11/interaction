export type Genre = "action" | "art" | "horror";

type Film = { title: string; tag: string; quote: string };
/** Three films in each genre. NAME is the star. */
export const FILMS: Record<Genre, Film[]> = {
  action: [
    { title: "NAME: No Refunds", tag: "One desk. One chair. No mercy.", quote: "“Loud.” My neighbour" },
    { title: "Deadline NAME", tag: "This Friday, the Wi-Fi goes down.", quote: "“I clapped. My seat folded.” A critic" },
    { title: "NAME Returns. Again.", tag: "They said it couldn't be done. It wasn't.", quote: "“Please stop.” The box office" },
  ],
  art: [
    { title: "the silence of NAME", tag: "Four hours. No interval. One crow.", quote: "Winner, Best Film (only entry)" },
    { title: "NAME, waiting for the kettle", tag: "Nothing happens, beautifully.", quote: "Official selection, my living room" },
    { title: "a fan. a room. NAME.", tag: "In black and white, for budget reasons.", quote: "Standing ovation (the chairs were late)" },
  ],
  horror: [
    { title: "NAME is typing...", tag: "Some messages should never be sent.", quote: "Last seen at 3:07 am" },
    { title: "Reply All: NAME", tag: "The whole office heard the scream.", quote: "214 unread" },
    { title: "NAME has joined the call", tag: "You're on mute. It can hear you.", quote: "Camera on" },
  ],
};

export const film = (genre: Genre, take: number, name: string): Film => {
  const f = FILMS[genre][take % FILMS[genre].length], star = name.trim() || "Nobody";
  return { ...f, title: f.title.replace("NAME", star) };
};

export const credits = (name: string) => `Written, directed, produced and believed by ${name.trim() || "Nobody"}. Costumes by whatever was clean. Stunts by autocorrect. Poster by baWra, the only real talent here.`;
