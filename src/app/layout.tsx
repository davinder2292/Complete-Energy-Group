import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { ConsentAnalytics } from "@/components/consent-analytics";
import { MotionProvider } from "@/components/ui/motion-provider";
import { getSite } from "@/lib/content";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const site = getSite();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  authors: [{ name: site.editorial.name, url: `${site.url}/about/` }],
  creator: site.name,
  publisher: site.name,
  category: "Energy",
  formatDetection: { email: false, address: false, telephone: false },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  verification: {
    google: site.googleSiteVerification || undefined,
    other: site.bingSiteVerification ? { "msvalidate.01": site.bingSiteVerification } : undefined,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen antialiased">
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
        <ConsentAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID ?? ""} />
      </body>
    </html>
  );
}
