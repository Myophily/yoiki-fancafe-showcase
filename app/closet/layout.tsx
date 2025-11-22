import { Metadata } from "next";
import { sanitizeJson } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "가요이의 옷장 - 가요이 팬카페",
  description:
    "가요이의 패션 스타일에서 영감을 받아보세요! 계절별 코디, 최신 트렌드, 패션 아이템 등 가요이의 스타일링 노하우를 만나보세요.",
  keywords: [
    "가요이 옷장",
    "가요이 패션",
    "가요이 스타일",
    "가요이 코디",
    "yoiki fashion",
    "yoiki style",
    "가요이 패션 스타일",
    "가요이 의상",
    "가요이 옷",
    "패션 영감",
    "스타일링 팁",
  ],
  openGraph: {
    title: "가요이의 옷장 - 가요이 팬카페",
    description:
      "가요이의 패션 스타일에서 영감을 받아보세요! 계절별 코디부터 최신 트렌드까지",
    url: "/closet",
    type: "website",
    images: [
      {
        url: "/images/og-closet.png",
        width: 1200,
        height: 630,
        alt: "가요이의 옷장 - 패션 스타일링",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "가요이의 옷장 - 가요이 팬카페",
    description: "가요이의 패션 스타일에서 영감을 받아보세요!",
    images: ["/images/og-closet.png"],
  },
  alternates: {
    canonical: "/closet",
  },
};

export default function ClosetLayout({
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
        name: "가요이의 옷장",
        item: `${
          process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
        }/closet`,
      },
    ],
  };

  const fashionCollectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "가요이의 옷장",
    description: "가요이의 패션 스타일과 코디 컬렉션",
    url: `${process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"}/closet`,
    inLanguage: "ko-KR",
    isPartOf: {
      "@type": "WebSite",
      name: "가요이 팬카페",
      url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
    },
    about: {
      "@type": "Thing",
      name: "가요이 패션",
      description: "가요이의 스타일과 패션 트렌드",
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
          __html: sanitizeJson(fashionCollectionSchema),
        }}
      />
      {children}
    </>
  );
}
