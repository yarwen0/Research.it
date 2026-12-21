import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// Variable width as well as weight: the notebook's condensed field labels and
// the normal-width reading text come from one family.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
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
    { media: "(prefers-color-scheme: light)", color: "#EDF3E4" },
    { media: "(prefers-color-scheme: dark)", color: "#111A16" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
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
