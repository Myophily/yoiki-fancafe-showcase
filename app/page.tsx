import React from "react";
import { Metadata } from "next";
import Layout from "@/components/layout/Layout";
import VideoSection from "@/components/home/VideoSection";
import AnnouncementsSection from "@/components/home/AnnouncementsSection";
import ClosetSection from "@/components/home/ClosetSection";
import PopularPostsSection from "@/components/home/PopularPostsSection";
import CourseSection from "@/components/home/CourseSection";

export const metadata: Metadata = {
  title: "가요이 팬카페 - Yoiki Fancafe | 가요이 키우기 커뮤니티",
  description:
    "가요이 팬들의 성지! 가요이 키우기 팁부터 최신 패션, 팬아트, 소통까지. 전 세계 가요이 팬들과 함께하는 특별한 공간입니다. Join the ultimate Yoiki fancafe community!",
  keywords: [
    "가요이",
    "가요이 키우기",
    "yoiki",
    "가요이 팬카페",
    "yoiki fancafe",
    "가요이 커뮤니티",
    "가요이 팬",
    "가요이 패션",
    "가요이 옷장",
    "가요이 영상",
    "가요이 공지사항",
  ],
  openGraph: {
    title: "가요이 팬카페 - Yoiki Fancafe | 가요이 키우기 커뮤니티",
    description:
      "가요이 팬들의 성지! 가요이 키우기 팁부터 최신 패션, 팬아트, 소통까지. 전 세계 가요이 팬들과 함께하는 특별한 공간입니다.",
    url: "/",
    type: "website",
    images: [
      {
        url: "/images/og-home.png",
        width: 1200,
        height: 630,
        alt: "가요이 팬카페 메인 페이지",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "가요이 팬카페 - Yoiki Fancafe",
    description:
      "가요이 팬들의 성지! 가요이 키우기부터 패션, 소통까지 모든 것이 있는 곳",
    images: ["/images/og-home.png"],
  },
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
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
    ],
  };

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "가요이 팬카페 메인",
    description: "가요이 팬들을 위한 커뮤니티 메인 페이지",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
    mainEntity: {
      "@type": "ItemList",
      name: "가요이 팬카페 주요 섹션",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "가요이 영상",
          url: `${
            process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
          }#video`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "공지사항",
          url: `${
            process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
          }/announcements`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "가요이의 옷장",
          url: `${
            process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
          }/closet`,
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "인기 게시글",
          url: `${
            process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
          }/community`,
        },
        {
          "@type": "ListItem",
          position: 5,
          name: "가요이 강의",
          url: `${
            process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"
          }/course`,
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionPageSchema),
        }}
      />
      <Layout>
        <div className="animate-fade-in">
          {/* Main heading for the home page */}
          <header className="sr-only">
            <h1>가요이 팬카페 - Yoiki Fancafe 메인 페이지</h1>
          </header>

          <VideoSection />
          <AnnouncementsSection />
          <ClosetSection />
          <PopularPostsSection />
          <CourseSection />
        </div>
      </Layout>
    </>
  );
}
