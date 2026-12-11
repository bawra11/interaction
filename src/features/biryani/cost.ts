export type Meat = "chicken" | "mutton" | "egg";
export type Crisis = "onion" | "gas" | "cook";
export type Shop = { plates: number; price: number; meat: Meat; potato: boolean; /** How many orders out of 100 come through a delivery app. */ app: number; rent: number; crisis: Crisis | null };
export const SHOP: Shop = { plates: 60, price: 220, meat: "chicken", potato: true, app: 40, rent: 40000, crisis: null };
export const LIMITS = { plates: [10, 250], price: [80, 500], app: [0, 100], rent: [10000, 150000] } as const;

export type Slice = { id: string; name: string; cost: number };
const MEAT: Record<Meat, [string, number]> = { chicken: ["Chicken", 42], mutton: ["Mutton", 118], egg: ["Two eggs", 15] };
const DAYS = 30, WAGES = 48000, CUT = 0.25, BOX = 11, TAX = 5 / 105, WASTE = 0.06;

/** What one plate is made of, in rupees. Rough Kolkata prices: the shape of the answer is the point. */
export function work(shop: Shop) {
  const { price, plates, app, crisis } = shop, [meat, meatCost] = MEAT[shop.meat];
  const food: Slice[] = [
    { id: "meat", name: meat, cost: meatCost },
    { id: "rice", name: "Rice", cost: 17 },
    ...(shop.potato ? [{ id: "potato", name: "The potato", cost: 4 }] : []),
    { id: "onion", name: "Onions", cost: crisis === "onion" ? 22 : 5 },
    { id: "ghee", name: "Ghee, dahi, spices", cost: 21 },
    { id: "gas", name: "Gas", cost: crisis === "gas" ? 14 : 6 },
  ];
  const each: Slice[] = [
    ...food,
    { id: "waste", name: "What you burnt", cost: food.reduce((sum, x) => sum + x.cost, 0) * WASTE },
    { id: "tax", name: "GST", cost: price * TAX },
    ...(app ? [{ id: "app", name: "Delivery app and box", cost: (app / 100) * (price * CUT + BOX) }] : []),
  ];
  const monthly = [{ id: "wages", name: "Wages", cost: WAGES * (crisis === "cook" ? 1.35 : 1) }, { id: "rent", name: "Rent", cost: shop.rent }];
  const left = price - each.reduce((sum, x) => sum + x.cost, 0), fixed = monthly.reduce((sum, x) => sum + x.cost, 0);
  const slices = [...each, ...monthly.map((x) => ({ ...x, cost: x.cost / (plates * DAYS) }))];
  const month = left * plates * DAYS - fixed;
  return { slices, keep: month / (plates * DAYS), month, breakEven: left > 0 ? Math.ceil(fixed / (left * DAYS) - 1e-9) : null };
}

/** One honest sentence. */
export function verdict(shop: Shop) {
  const { keep, month, breakEven } = work(shop);
  if (!shop.potato && keep > 0) return "The margins are excellent. You removed the potato, so there will be no customers, but the margins are excellent.";
  if (breakEven === null) return "Every plate loses money, so now you need volume. Congratulations, it's a startup.";
  if (keep < -60) return "You're not selling biryani. You're sponsoring it.";
  if (keep < 0) return `You lose money until plate ${breakEven}. Every day. Then you may eat.`;
  if (month < 30000) return "After all that, you'd earn more as your own waiter.";
  if (shop.price >= 400) return "At this price people photograph it first. Budget for garnish.";
  if (shop.app > 70) return "The delivery app runs a lovely biryani business. You're its kitchen.";
  if (month < 200000) return "It works. You won't be rich, but you'll always know where dinner is.";
  return "Suspiciously healthy. Numbers like these deserve a website, by somebody who noticed.";
}
