import { Metadata } from "next";
import { sanitizeJson } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "자유게시판 - 가요이 팬카페",
  description:
    "가요이 팬들의 자유로운 소통 공간. 가요이에 대한 모든 이야기를 자유롭게 나누세요. 팬아트, 후기, 일상 등 다양한 주제로 소통해요!",
  keywords: [
    "가요이 자유게시판",
    "가요이 커뮤니티",
    "가요이 팬 소통",
    "yoiki community",
    "가요이 팬카페 게시판",
    "가요이 팬아트",
    "가요이 후기",
    "가요이 일상",
  ],
  openGraph: {
    title: "자유게시판 - 가요이 팬카페",
    description:
      "가요이 팬들의 자유로운 소통 공간. 가요이에 대한 모든 이야기를 자유롭게 나누세요.",
    url: "/community",
    type: "website",
    images: [
      {
        url: "/images/og-community.png",
        width: 1200,
        height: 630,
        alt: "가요이 팬카페 자유게시판",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "자유게시판 - 가요이 팬카페",
    description: "가요이 팬들의 자유로운 소통 공간",
    images: ["/images/og-community.png"],
  },
  alternates: {
    canonical: "/community",
  },
};

export default function CommunityLayout({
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
        name: "자유게시판",
        item: `${
          process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
        }/community`,
      },
    ],
  };

  const forumSchema = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    name: "가요이 팬카페 자유게시판",
    description: "가요이 팬들의 자유로운 소통 공간",
    url: `${process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"}/community`,
    inLanguage: "ko-KR",
    isPartOf: {
      "@type": "WebSite",
      name: "가요이 팬카페",
      url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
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
          __html: sanitizeJson(forumSchema),
        }}
      />
      {children}
    </>
  );
}
