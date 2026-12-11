export type StopText = {
  name: string;
  line: string;
  /** Label of the button that triggers the stop's action, so it works by keyboard and touch too. */
  action: string;
  /** Light text for dark looks. */
  dark?: boolean;
};

export const STOPS: StopText[] = [
  { name: "The Floor", line: "I broke every toy I owned. For research.", action: "Break it" },
  { name: "The Sketch", line: "They said colour inside the lines. I moved the lines.", action: "Splash some paint" },
  { name: "The Red Road", line: "Other kids had film stars on the wall. I had exhaust pipes.", action: "Ring the bell", dark: true },
  { name: "The First Camera", line: "Good light is free. Good taste is not.", action: "Take a picture", dark: true },
  { name: "The Night Shoot", line: "Give me darkness and thirty seconds.", action: "Save my photo", dark: true },
  { name: "The Blueprint", line: "Four years of civil engineering. My work still doesn't collapse.", action: "Drop a bus on it", dark: true },
  { name: "The Side Hustle", line: "10,000 people downloaded an app I designed. I was still studying concrete.", action: "Download it too" },
  { name: "The Windmills", line: "I predicted when windmills would break. Your deadline is easier.", action: "Show me the sick one", dark: true },
  { name: "The Loading Bar", line: "It took 10 seconds to load. I took it personally.", action: "Drive through it" },
  { name: "The Robots", line: "Now the toys do what I say. Mostly.", action: "Give an order" },
  { name: "The Garage", line: "Pick my next ride. You're paying for it.", action: "Drive this one", dark: true },
];
