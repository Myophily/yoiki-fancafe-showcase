import { Metadata } from "next";
import { sanitizeJson } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "가요이 강의 - 가요이 팬카페",
  description:
    "가요이와 함께하는 특별한 강의! 가요이 키우기 노하우, 패션 스타일링, 라이프스타일 팁까지. 가요이 전문가가 되어보세요!",
  keywords: [
    "가요이 강의",
    "가요이 키우기",
    "가요이 교육",
    "yoiki course",
    "yoiki tutorial",
    "가요이 배우기",
    "가요이 노하우",
    "가요이 팁",
    "가요이 가이드",
    "가요이 전문가",
  ],
  openGraph: {
    title: "가요이 강의 - 가요이 팬카페",
    description:
      "가요이와 함께하는 특별한 강의! 가요이 키우기부터 패션 스타일링까지",
    url: "/course",
    type: "website",
    images: [
      {
        url: "/images/og-course.png",
        width: 1200,
        height: 630,
        alt: "가요이 강의 - 가요이 팬카페",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "가요이 강의 - 가요이 팬카페",
    description: "가요이와 함께하는 특별한 강의!",
    images: ["/images/og-course.png"],
  },
  alternates: {
    canonical: "/course",
  },
};

export default function CourseLayout({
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
        name: "가요이 강의",
        item: `${
          process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
        }/course`,
      },
    ],
  };

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: "가요이 코스",
    description: "가요이 키우기의 여행 코스",
    provider: {
      "@type": "Organization",
      name: "가요이 팬카페",
      url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
    },
    courseMode: "online",
    inLanguage: "ko-KR",
    url: `${
      process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
    }/course`,
    about: {
      "@type": "Thing",
      name: "가요이",
      description: "가요이 캐릭터와 관련된 모든 것",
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
          __html: sanitizeJson(courseSchema),
        }}
      />
      {children}
    </>
  );
}
