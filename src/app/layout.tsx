import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlopScore | A credit score for keeping your word",
  description: "Don't flop. Make a promise, prove it, and build a playful follow-through score with friends. No banks involved.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#173D2B" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
