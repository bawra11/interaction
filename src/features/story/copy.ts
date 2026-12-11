export type StopText = {
  name: string;
  line: string;
  /** Label of the button that triggers the stop's action, so it works by keyboard and touch too. */
  action: string;
  /** Light text for dark looks. */
  dark?: boolean;
};

export const STOPS: StopText[] = [
  { name: "The Floor", line: "My toys worked perfectly. Then I wondered why.", action: "Wonder why" },
  { name: "The Sketch", line: "The brief said stay inside the lines. I asked who drew them.", action: "Splash some paint" },
  { name: "The Red Road", line: "One gear, no mirrors, and strong opinions about torque.", action: "Ring the bell", dark: true },
  { name: "The First Camera", line: "It had enough zoom to photograph people without having to meet them.", action: "Take a picture", dark: true },
  { name: "The Night Shoot", line: "Two hours of waiting for eleven seconds of film. I now bill by the hour.", action: "Take my card", dark: true },
  { name: "The Blueprint", line: "I trained on bridges, where \"we'll fix it in the next release\" is a crime.", action: "Drop a bus on it", dark: true },
  { name: "The Side Hustle", line: "10,000 people installed an app I designed, while I sat an exam on cement.", action: "Make it 10,001" },
  { name: "The Windmills", line: "I predicted which windmills would fail. Nobody thanks you for the quiet ones.", action: "Show me the sick one", dark: true },
  { name: "The Loading Bar", line: "Ten seconds to load. Somewhere, a meeting decided that was fine.", action: "Drive through it" },
  { name: "The Robots", line: "I gave the toys intelligence. They asked for context.", action: "Ask nicely" },
  { name: "The Garage", line: "I priced my work against the market. This is the market. Pick one.", action: "Drive this one", dark: true },
];
