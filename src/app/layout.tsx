import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { AuthProvider } from "@/components/AuthProvider";
import { FormModalsProvider } from "@/components/FormModalsProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "IVAF - Indian Visual Arts Foundation",
  description:
    "Preserving and promoting the rich visual heritage of India through distinctions, courses, exhibitions, and curated galleries.",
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
