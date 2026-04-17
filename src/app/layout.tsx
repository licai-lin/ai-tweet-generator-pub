import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")

const brandName = "AI Tweet Generator"
const siteHandle = "@aitweetgenerator"
const contactEmail = "licai.868@gmail.com"
const description =
  "Generate concise, high-quality tweets instantly with AI. Turn ideas into shareable X-ready drafts for consistent social posting."

export const viewport: Viewport = {
  themeColor: "#111111",
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brandName} | Create Better Tweets Fast`,
    template: `%s | ${brandName}`,
  },
  description,
  applicationName: brandName,
  keywords: [
    "AI tweet generator",
    "tweet writer",
    "X post generator",
    "social media tweet ideas",
    "viral tweet generator",
    "tweet draft creator",
    "twitter content generator",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/icon", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
    shortcut: ["/icon"],
  },
  manifest: "/manifest.webmanifest",
  category: "writing",
  creator: brandName,
  publisher: brandName,
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: brandName,
    title: `${brandName} | Create Better Tweets Fast`,
    description,
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "AI Tweet Generator preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${brandName} | Create Better Tweets Fast`,
    description,
    creator: siteHandle,
    site: siteHandle,
    images: [
      {
        url: "/twitter-image",
        alt: "AI Tweet Generator preview",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
}

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: brandName,
      url: siteUrl,
      email: contactEmail,
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: contactEmail,
          availableLanguage: ["en"],
        },
      ],
    },
    {
      "@type": "WebSite",
      name: brandName,
      url: siteUrl,
      description,
      inLanguage: "en-US",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebApplication",
      name: brandName,
      applicationCategory: "UtilitiesApplication",
      offers: {
        "@type": "Offer",
        price: "2",
        priceCurrency: "USD",
      },
      url: siteUrl,
      description,
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  )
}
