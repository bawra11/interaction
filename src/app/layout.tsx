import type { Metadata, Viewport } from "next";
import { Bowlby_One, Hind_Siliguri } from "next/font/google";
import { RemixPanel } from "@/features/remix";
import "./globals.css";

const display = Bowlby_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const text = Hind_Siliguri({ weight: ["500", "700"], subsets: ["latin", "bengali"], variable: "--font-text" });

export const metadata: Metadata = {
  title: { default: "baWra11. Some assembly required.", template: "%s | baWra11" },
  description: "I build websites and apps, and I have opinions about yours. Drive my life story, then play with my toys.",
};

export const viewport: Viewport = { themeColor: "#f7f9fc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <RemixPanel />
      </body>
    </html>
  );
}
