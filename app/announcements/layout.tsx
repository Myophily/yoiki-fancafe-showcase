import { Metadata } from "next";
import { sanitizeJson } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "공지사항 - 가요이 팬카페",
  description:
    "가요이 팬카페의 최신 소식과 공지사항을 확인하세요. 중요한 업데이트, 이벤트 정보, 팬카페 운영 관련 소식을 놓치지 마세요!",
  keywords: [
    "가요이 공지사항",
    "가요이 팬카페 공지",
    "가요이 소식",
    "가요이 업데이트",
    "yoiki announcement",
    "yoiki news",
    "가요이 이벤트",
    "팬카페 공지",
    "가요이 팬카페 소식",
  ],
  openGraph: {
    title: "공지사항 - 가요이 팬카페",
    description: "가요이 팬카페의 최신 소식과 공지사항을 확인하세요.",
    url: "/announcements",
    type: "website",
    images: [
      {
        url: "/images/og-announcements.png",
        width: 1200,
        height: 630,
        alt: "가요이 팬카페 공지사항",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "공지사항 - 가요이 팬카페",
    description: "가요이 팬카페의 최신 소식과 공지사항",
    images: ["/images/og-announcements.png"],
  },
  alternates: {
    canonical: "/announcements",
  },
};

export default function AnnouncementsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "홈",
        item: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "공지사항",
        item: `${
          process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
        }/announcements`,
      },
    ],
  };

  const newsSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "가요이 팬카페 공지사항",
    description: "가요이 팬카페의 최신 소식과 공지사항",
    url: `${
      process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
    }/announcements`,
    inLanguage: "ko-KR",
    isPartOf: {
      "@type": "WebSite",
      name: "가요이 팬카페",
      url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
    },
    about: {
      "@type": "Thing",
      name: "가요이 팬카페 운영",
      description: "가요이 팬카페 운영 및 커뮤니티 소식",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: sanitizeJson(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: sanitizeJson(newsSchema),
        }}
      />
      {children}
    </>
  );
}
