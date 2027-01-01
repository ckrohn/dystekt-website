import type { Metadata } from "next";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { JsonLd } from "./components/JsonLd";
import { PlaybackProvider } from "./music/AudioPlayer";
import { siteUrl } from "./lib/metadata";
import { bandStructuredData, websiteStructuredData } from "./lib/structured-data";
import "./globals.css";
import "./music/player.css";
import "./home.css";
import "./gigs/gigs.css";
import "./pages.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Dystekt",
  icons: {
    icon: { url: "/favicon.png", type: "image/png", sizes: "192x192" },
    shortcut: "/favicon.png",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <JsonLd data={websiteStructuredData} />
        <JsonLd data={bandStructuredData} />
        <PlaybackProvider>
          <div className="site-shell">
            <SiteHeader />
            {children}
            <SiteFooter />
          </div>
        </PlaybackProvider>
      </body>
    </html>
  );
}
