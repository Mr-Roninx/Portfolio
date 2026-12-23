import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import "./heroes.css";

const font = Instrument_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sanjay N, AI Engineer",
  description:
    "Sanjay N builds and tests end-to-end AI applications: agents, MCP servers, retrieval and explainable computer vision.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
