import { Metadata } from "next";
import { getDb } from '@/lib/db';
import { closetItems } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const runtime = 'edge';

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

// Helper function to check if an image URL is Base64 encoded
function isBase64Image(url: string): boolean {
  return url.startsWith('data:image/');
}

// Helper function to get social media compatible image URL
function getSocialMediaImageUrl(imageUrl: string, fallbackUrl: string): string {
  return isBase64Image(imageUrl) ? fallbackUrl : imageUrl;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const db = await getDb();
    
    // Fetch closet item data for metadata
    const closetItem = await db
      .select({
        id: closetItems.id,
        title: closetItems.title,
        description: closetItems.description,
        season: closetItems.season,
        tags: closetItems.tags,
        images: closetItems.images,
        createdAt: closetItems.createdAt,
        updatedAt: closetItems.updatedAt,
      })
      .from(closetItems)
      .where(eq(closetItems.id, id))
      .limit(1);

    if (!closetItem[0]) {
      return {
        title: "옷장 아이템을 찾을 수 없습니다 - 가요이 팬카페",
        description: "요청하신 옷장 아이템을 찾을 수 없습니다.",
      };
    }

    const item = closetItem[0];
    const title = `${item.title} - 가요이의 옷장`;
    const description = item.description || `가요이의 ${item.season} 시즌 패션 아이템입니다. 가요이 스타일에서 영감을 받아보세요!`;

    return {
      title,
      description,
      keywords: [
        "가요이 패션",
        "가요이 스타일",
        "가요이 옷장",
        item.season,
        item.title,
        "yoiki fashion",
        "패션 아이템",
        "스타일링",
        ...(item.tags || [])
      ],
      openGraph: {
        title,
        description,
        url: `/closet/${id}`,
        type: "article",
        publishedTime: item.createdAt?.toISOString(),
        modifiedTime: item.updatedAt?.toISOString(),
        section: "Fashion",
        tags: item.tags || [],
        images: item.images ? (function() {
          try {
            const imageArray = JSON.parse(item.images);
            if (imageArray.length > 0) {
              const socialImageUrl = getSocialMediaImageUrl(imageArray[0], "/images/og-closet-item.png");
              return [
                {
                  url: socialImageUrl,
                  width: 800,
                  height: 600,
                  alt: item.title,
                },
              ];
            } else {
              return [
                {
                  url: "/images/og-closet-item.png",
                  width: 1200,
                  height: 630,
                  alt: item.title,
                },
              ];
            }
          } catch {
            return [
              {
                url: "/images/og-closet-item.png",
                width: 1200,
                height: 630,
                alt: item.title,
              },
            ];
          }
        })() : [
          {
            url: "/images/og-closet-item.png",
            width: 1200,
            height: 630,
            alt: item.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [item.images ? (function() {
          try {
            const imageArray = JSON.parse(item.images);
            if (imageArray.length > 0) {
              return getSocialMediaImageUrl(imageArray[0], "/images/og-closet-item.png");
            } else {
              return "/images/og-closet-item.png";
            }
          } catch {
            return "/images/og-closet-item.png";
          }
        })() : "/images/og-closet-item.png"],
      },
      alternates: {
        canonical: `/closet/${id}`,
      },
    };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error generating metadata for closet item:', error);
    }
    return {
      title: "옷장 아이템 - 가요이 팬카페",
      description: "가요이의 패션 아이템입니다.",
    };
  }
}

export default function ClosetItemLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}