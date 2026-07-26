import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { AuthProvider } from "@/components/AuthProvider";
import { FormModalsProvider } from "@/components/FormModalsProvider";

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
    <html lang="en" className="scroll-smooth">
      <body className="bg-black min-h-screen text-white font-sans selection:bg-white selection:text-black overflow-x-hidden antialiased">
        <AuthProvider>
          <FormModalsProvider>
            <Shell>{children}</Shell>
          </FormModalsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
