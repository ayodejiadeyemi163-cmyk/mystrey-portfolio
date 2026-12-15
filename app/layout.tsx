import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { ThemeProvider } from "next-themes";
import {
  Anton,
  Archivo_Black,
  Bebas_Neue,
  Caveat_Brush,
  Cormorant_Garamond,
  DM_Serif_Display,
  Fredoka,
  IBM_Plex_Mono,
  Inter_Tight,
  Playfair_Display,
  Space_Grotesk,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-tight",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const caveatBrush = Caveat_Brush({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caveat-brush",
  fallback: ["cursive"],
});

const anton = Anton({
  preload: false,
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-anton",
  fallback: ["Impact", "sans-serif"],
});

const playfair = Playfair_Display({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
  fallback: ["Georgia", "serif"],
});

const fredoka = Fredoka({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fredoka",
  fallback: ["Trebuchet MS", "sans-serif"],
});

const spaceGrotesk = Space_Grotesk({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
  fallback: ["Arial", "sans-serif"],
});

const spaceMono = Space_Mono({
  preload: false,
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-mono",
  fallback: ["ui-monospace", "monospace"],
});

const cormorant = Cormorant_Garamond({
  preload: false,
  weight: ["300", "400", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cormorant",
  fallback: ["Georgia", "serif"],
});

const dmSerif = DM_Serif_Display({
  preload: false,
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-serif",
  fallback: ["Georgia", "serif"],
});

const archivoBlack = Archivo_Black({
  preload: false,
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archivo-black",
  fallback: ["Arial Black", "sans-serif"],
});

const bebas = Bebas_Neue({
  preload: false,
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bebas",
  fallback: ["Arial Narrow", "sans-serif"],
});

const plexMono = IBM_Plex_Mono({
  preload: false,
  weight: ["400", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plex-mono",
  fallback: ["ui-monospace", "monospace"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mystrey.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Mystrey: Web Developer in Lagos, Nigeria",
  description:
    "Mystrey builds websites and platforms for Nigerian businesses. Web development only. Live work, builds in progress and the contact line, in one room.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Mystrey",
    title: "Mystrey: Web Developer in Lagos, Nigeria",
    description: "Websites for Nigerian businesses that look international.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mystrey: Web Developer in Lagos, Nigeria",
    description: "Websites for Nigerian businesses that look international.",
  },
  icons: { icon: "/favicon.svg" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F9FF" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1220" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const fontVars = [
  interTight.variable,
  caveatBrush.variable,
  anton.variable,
  playfair.variable,
  fredoka.variable,
  spaceGrotesk.variable,
  spaceMono.variable,
  cormorant.variable,
  dmSerif.variable,
  archivoBlack.variable,
  bebas.variable,
  plexMono.variable,
].join(" ");

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") || undefined;

  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="theme"
          disableTransitionOnChange={false}
          nonce={nonce}
        >
          {children}
        </ThemeProvider>
        <div className="grain" aria-hidden="true" />
        <noscript
          dangerouslySetInnerHTML={{
            __html: "<style>.curtain{display:none!important}.pre{opacity:1!important}</style>",
          }}
        />
      </body>
    </html>
  );
}
