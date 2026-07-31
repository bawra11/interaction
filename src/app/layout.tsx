import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { AuthProvider } from "@/components/AuthProvider";
import { FormModalsProvider } from "@/components/FormModalsProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { PAGE_COPY } from "@/lib/content";
import { getContentSite } from "@/lib/content-store";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-inter",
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
    <html lang="en" className={`scroll-smooth ${inter.variable}`}>
      <body className={`${inter.className} bg-black min-h-screen text-white font-sans selection:bg-white selection:text-black overflow-x-hidden antialiased`}>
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
