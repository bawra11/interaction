/** Where the printer on the screen says it lives. */
export const SCREEN = "192.168.11.11";

export const isAddress = (text: string) => /^(\d{1,3}\.){3}\d{1,3}$/.test(text) && text.split(".").every((n) => Number(n) <= 255);

export const whereTo = (address: string): "screen" | "real" | "nowhere" => (address === SCREEN ? "screen" : isAddress(address) ? "real" : "nowhere");
