export type StopText = {
  /** Read one after another, these are the whole story in eleven lines. */
  name: string;
  line: string;
  /** Label of the button that triggers the stop's action, so it works by keyboard and touch too. */
  action: string;
  /** Light text for dark looks. */
  dark?: boolean;
};

export const STOPS: StopText[] = [
  { name: "Took toys apart", line: "My toys worked perfectly. Then I wondered why.", action: "Wonder why" },
  { name: "Drew outside the lines", line: "The brief said stay inside the lines. I asked who drew them.", action: "Splash some paint" },
  { name: "Fell for wheels", line: "One gear, no mirrors, and strong opinions about torque.", action: "Ring the bell", dark: true },
  { name: "Learned to see", line: "It had enough zoom to photograph people without having to meet them.", action: "Take a picture", dark: true },
  { name: "Learned to wait", line: "Two hours of waiting for eleven seconds of film. I now bill by the hour.", action: "Take my card", dark: true },
  { name: "Learned to build", line: "I trained on bridges, where \"we'll fix it in the next release\" is a crime.", action: "Drop stress on it", dark: true },
  { name: "Built an app instead", line: "10,000 people installed an app I designed, while I sat an exam on cement.", action: "Make it 10,001" },
  { name: "Taught machines to worry", line: "I predicted which windmills would fail. Nobody thanks you for the quiet ones.", action: "Show me the sick one", dark: true },
  { name: "Made slow things fast", line: "Ten seconds to load. Somewhere, a meeting decided that was fine.", action: "Drive through it" },
  { name: "Put AI to work", line: "I gave the toys intelligence. They asked for context.", action: "Ask nicely" },
  { name: "Now yours, for a fee", line: "I priced my work against the market. This is the market. Pick one.", action: "Drive this one", dark: true },
];
