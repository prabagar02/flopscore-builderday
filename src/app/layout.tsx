import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLOP | Keep your promises",
  description: "Make a promise, log your progress, and build a reliability score with friends.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#173D2B" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
