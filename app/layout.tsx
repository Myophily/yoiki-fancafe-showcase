import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ClientProviders from "./providers";
import Link from "next/link";
import { sanitizeJson } from "@/lib/sanitize";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";

const inter = Inter({ subsets: ["latin"] });

function WebsiteInfo() {
  return (
    <div className="text-peach-300 text-center py-4">
      <p className="text-sm text-gray-600">
        &copy; 2025 가요이 팬카페. All rights reserved.
      </p>
      <p className="text-sm text-gray-600">Contact: myophily@지메일.com</p>
      <p className="text-sm text-gray-600">
        <Link
          href="/privacy-policy"
          className="hover:text-orangered transition-colors"
        >
          Privacy Policy
        </Link>{" "}
        |{" "}
        <Link
          href="/terms-of-service"
          className="hover:text-orangered transition-colors"
        >
          Terms of Service
        </Link>
      </p>
    </div>
  );
}

export const metadata: Metadata = {
  title: {
    default: "가요이 팬카페 - Yoiki Fancafe | 가요이 키우기 커뮤니티",
    template: "%s | 가요이 팬카페",
  },
  description:
    "가요이 팬들을 위한 최고의 커뮤니티 플랫폼. 가요이 키우기, 패션 스타일, 팬아트, 소통 공간에서 다른 팬들과 함께하세요. Yoiki fancafe for fans worldwide.",
  keywords: [
    "가요이",
    "가요이 키우기",
    "yoiki",
    "가요이 팬카페",
    "yoiki fancafe",
    "가요이 커뮤니티",
    "가요이 팬",
    "yoiki fan",
    "가요이 패션",
    "가요이 스타일",
    "가요이 팬아트",
    "편집몬",
  ],
  authors: [{ name: "가요이 팬카페" }],
  creator: "가요이 팬카페",
  publisher: "가요이 팬카페",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
  ),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/",
    siteName: "가요이 팬카페",
    title: "가요이 팬카페 - Yoiki Fancafe | 가요이 키우기 커뮤니티",
    description:
      "가요이 팬들을 위한 최고의 커뮤니티 플랫폼. 가요이 키우기, 패션 스타일, 팬아트, 소통 공간에서 다른 팬들과 함께하세요.",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "가요이 팬카페 - Yoiki Fancafe",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "가요이 팬카페 - Yoiki Fancafe",
    description: "가요이 팬들을 위한 최고의 커뮤니티 플랫폼",
    images: ["/images/og-image.png"],
    creator: "@yoiki_fancafe",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
  },
  verification: {
    google:
      process.env.GOOGLE_SITE_VERIFICATION || "your-google-verification-code",
    other: {
      "naver-site-verification": process.env.NAVER_SITE_VERIFICATION || "",
    },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4834a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "가요이 팬카페",
    alternateName: "Yoiki Fancafe",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
    logo: `${process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"}/logo.png`,
    description:
      "가요이 팬들을 위한 최고의 커뮤니티 플랫폼. 가요이 키우기, 패션 스타일, 팬아트, 소통 공간",
    foundingDate: "2025",
    contactPoint: {
      "@type": "ContactPoint",
      email: "@gmail.com",
      contactType: "customer service",
    },
    sameAs: ["https://twitter.com/yoiki_fancafe"],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "가요이 팬카페",
    alternateName: "Yoiki Fancafe",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
    description: "가요이 팬들을 위한 최고의 커뮤니티 플랫폼",
    inLanguage: "ko-KR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${
          process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
        }/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="ko">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: sanitizeJson(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: sanitizeJson(websiteSchema),
          }}
        />
        <GoogleAnalytics />
      </head>
      <body className={inter.className}>
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 z-50 bg-peach-500 text-white px-4 py-2 rounded-br-md"
        >
          메인 콘텐츠로 건너뛰기
        </a>
        <ClientProviders>
          <div id="root">{children}</div>
        </ClientProviders>
        <footer role="contentinfo">
          <WebsiteInfo />
        </footer>
      </body>
    </html>
  );
}
