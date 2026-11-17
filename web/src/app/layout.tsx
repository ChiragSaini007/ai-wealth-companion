import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Nav } from "@/components/Nav";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Steady: your wealth companion",
  description: "Track every investment, set targets, and stay on course in under fifteen minutes a week.",
};
export const viewport: Viewport = { themeColor: "#0f4c45" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}>
      <body className="min-h-screen">
        <ClerkProvider dynamic>
          <Nav />
          <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-20 md:pb-12 md:pt-24">{children}</main>
          <footer className="mx-auto max-w-2xl px-4 pb-24 text-center text-xs text-muted md:pb-10">
            Steady uses AI to analyse your data. It never holds or moves your money. Investments in securities are subject to market risks; past performance is not indicative of future returns.{" "}
            <Link href="/legal" className="underline">Disclosures and privacy</Link>
          </footer>
        </ClerkProvider>
      </body>
    </html>
  );
}
