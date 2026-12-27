import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Source_Serif_4, Special_Gothic } from "next/font/google";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// A plain grotesque for the interface and a book serif, at regular weight,
// for page and section titles.
const sans = Special_Gothic({
  subsets: ["latin"],
  variable: "--font-sans",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const description =
  "Give it a topic. It reads the papers on arXiv, records what each one did, and finds the gaps between them.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Research.it — find the open problems in a field",
    template: "%s · Research.it",
  },
  description,
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "Research.it",
    description,
    images: ["/logo.png"],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Research.it",
    description,
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F8F5" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1516" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
