import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import { generateWebSiteSchema } from "@/lib/schema";
import { SITE_URL, SITE_NAME, SITE_FULL_NAME, SITE_DESCRIPTION } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const defaultTitle = `${SITE_NAME}: Airbnb Earnings CSV to Owner Statements, Free`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: `${SITE_NAME} (${SITE_FULL_NAME})`,
  openGraph: {
    siteName: `${SITE_NAME} (${SITE_FULL_NAME})`,
    type: "website",
    locale: "en_US",
    title: defaultTitle,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const webSiteSchema = generateWebSiteSchema();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4437016471828719"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <header className="no-print border-b border-line bg-white">
          <div className="max-w-[1120px] mx-auto px-5 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Link href="/" className="flex items-center shrink-0" aria-label={`${SITE_NAME}, ${SITE_FULL_NAME}, home`}>
              <Image
                src="/images/roas-lockup.png"
                alt={`${SITE_NAME}, ${SITE_FULL_NAME}`}
                width={1443}
                height={524}
                priority
                className="h-16 sm:h-[4.5rem] w-auto max-w-none shrink-0"
              />
            </Link>
            <nav className="flex items-center gap-3 sm:gap-5 text-sm text-muted shrink-0">
              <Link href="/" className="hover:text-ink">Converter</Link>
              <Link href="/guides" className="hover:text-ink">Guides</Link>
              <Link href="/blog" className="hover:text-ink">Articles</Link>
              <Link href="/faq" className="hover:text-ink">FAQ</Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="no-print border-t border-line mt-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 text-center text-muted text-sm space-y-2">
            <p>
              &copy; {new Date().getFullYear()} {SITE_NAME} ({SITE_FULL_NAME}). This site is
              independent. It is not made by or connected to Airbnb. Airbnb is a trademark of its owner.
            </p>
            <p>Nothing on this site is tax, legal or accounting advice. Check your numbers with a tax professional.</p>
            <p className="flex items-center justify-center gap-3 pt-1">
              <Link href="/privacy-policy" className="hover:text-ink">Privacy Policy</Link>
              <span aria-hidden="true">·</span>
              <Link href="/about" className="hover:text-ink">About</Link>
              <span aria-hidden="true">·</span>
              <Link href="/contact" className="hover:text-ink">Contact</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
