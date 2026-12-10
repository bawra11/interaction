/** How the waiter's window talks to the kitchen's window. Same computer, no server. */
export type Message = { type: "order"; from: string; dishes: string[] } | { type: "kitchen"; open: boolean; waiting: number };
export const openChannel = () => new BroadcastChannel("kitchen-rush");
