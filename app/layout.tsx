import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// Self-hosted by Next at build time, so there is no request to Google when a
// visitor loads the page and no layout jump when the font arrives.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const SITE_URL = "https://zomato-lite-rosy.vercel.app";
const OG_IMAGE =
  "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1200";

/**
 * Runs before paint so a dark-mode visitor never sees a white flash.
 * Safe to inline: it contains no user input.
 */
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("zomato-lite:theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var dark = stored ? stored === "dark" : prefersDark;
    document.documentElement.classList.toggle("dark", dark);
  } catch (error) {}
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zomato Lite — Good food, close to home",
    template: "%s | Zomato Lite",
  },
  description:
    "Discover hand-picked restaurants in and around Sector 32, Noida, compare real ratings, and leave a review that helps the next person order well.",
  applicationName: "Zomato Lite",
  keywords: [
    "restaurants in Noida",
    "Sector 32 Noida restaurants",
    "restaurant reviews",
    "food discovery",
    "Noida food",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Zomato Lite",
    title: "Zomato Lite — Good food, close to home",
    description:
      "Eight hand-picked places in and around Sector 32, Noida. Search by dish, filter by what matters, and read reviews from people who actually ate there.",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 800,
        alt: "A spread of Indian curries, tandoori chicken, and fresh naan.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zomato Lite — Good food, close to home",
    description:
      "Discover restaurants around Sector 32, Noida, compare real ratings, and leave a useful review.",
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffaf4" },
    { media: "(prefers-color-scheme: dark)", color: "#141110" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:text-small focus:font-semibold focus:text-accent-foreground"
        >
          Skip to content
        </a>
        <SiteHeader />
        {/* tabIndex lets the skip link move focus here, not just the scroll. */}
        <div id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
