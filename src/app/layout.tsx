import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Golos_Text } from "next/font/google";
import "./globals.css";

const dela = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin", "cyrillic"],
  variable: "--font-dela",
});

const golos = Golos_Text({
  subsets: ["latin", "cyrillic"],
  variable: "--font-golos",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
};

export const viewport: Viewport = {
  themeColor: "#070b24",
  colorScheme: "only light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className={`${dela.variable} ${golos.variable}`}>
      <body>{children}</body>
    </html>
  );
}
