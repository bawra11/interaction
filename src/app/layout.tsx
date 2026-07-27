import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { AuthProvider } from "@/components/AuthProvider";
import { FormModalsProvider } from "@/components/FormModalsProvider";
import { PAGE_COPY } from "@/lib/content";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable}`}>
      <body className={`${inter.className} bg-black min-h-screen text-white font-sans selection:bg-white selection:text-black overflow-x-hidden antialiased`}>
        <AuthProvider>
          <FormModalsProvider>
            <Shell>{children}</Shell>
          </FormModalsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
