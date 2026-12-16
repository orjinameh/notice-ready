import type { Metadata } from "next";
import Link from "next/link";

import { NoticeMark } from "@/components/icons";

import "./globals.css";

export const metadata: Metadata = {
  title: "NoticeReady",
  description: "Verified critical dates and notice mechanics for commercial leases, on SubQ Savant.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <NoticeMark size={20} />
            </span>
            NoticeReady
          </Link>
          <span className="tagline">no proof, no date</span>
          <nav>
            <Link href="/">cases</Link>
            <Link href="/play">playground</Link>
          </nav>
        </header>
        {children}
        <footer className="footer">
          Built for The Contextmaxxing Competition with SubQ Savant. Not legal advice.
        </footer>
      </body>
    </html>
  );
}
