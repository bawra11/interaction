import type { Metadata } from "next";
import { Bebas_Neue, Caveat, DM_Sans } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { AuthProvider } from "@/components/AuthProvider";
import { FormModalsProvider } from "@/components/FormModalsProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { PAGE_COPY } from "@/lib/content";
import { getContentSite } from "@/lib/content-store";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
  display: "swap",
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: PAGE_COPY.meta.title,
  description: PAGE_COPY.meta.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = await getContentSite();

  return (
    <html
      lang="en"
      className={`scroll-smooth ${dmSans.variable} ${bebas.variable} ${caveat.variable}`}
    >
      <body
        className={`${dmSans.className} min-h-screen text-[var(--foreground)] font-sans selection:bg-[var(--brand-green)] selection:text-white overflow-x-hidden antialiased`}
      >
        <AuthProvider>
          <CatalogProvider>
            <FormModalsProvider>
              <Shell site={site}>{children}</Shell>
            </FormModalsProvider>
          </CatalogProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
