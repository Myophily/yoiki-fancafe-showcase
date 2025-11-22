import { Metadata } from "next";
import { getDb } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const runtime = 'edge';

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const db = await getDb();
    
    // Fetch post data for metadata
    const post = await db
      .select({
        id: posts.id,
        title: posts.title,
        content: posts.content,
        authorId: posts.authorId,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        type: posts.type,
      })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);

    if (!post[0]) {
      return {
        title: "게시글을 찾을 수 없습니다 - 가요이 팬카페",
        description: "요청하신 게시글을 찾을 수 없습니다.",
      };
    }

    const postData = post[0];
    
    // Extract plain text from HTML content for description
    const plainTextContent = postData.content
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim()
      .substring(0, 160); // Limit description length

    const title = `${postData.title} - 가요이 팬카페`;
    const description = plainTextContent || `가요이 팬카페의 ${postData.type} 게시글입니다.`;

    return {
      title,
      description,
      keywords: [
        "가요이",
        "가요이 팬카페",
        "가요이 게시글",
        postData.type,
        postData.title,
        "yoiki fancafe"
      ],
      openGraph: {
        title,
        description,
        url: `/community/${id}`,
        type: "article",
        publishedTime: postData.createdAt?.toISOString(),
        modifiedTime: postData.updatedAt?.toISOString(),
        authors: [`/profile/${postData.authorId}`],
        section: postData.type,
        images: [
          {
            url: "/images/og-post.png",
            width: 1200,
            height: 630,
            alt: postData.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ["/images/og-post.png"],
      },
      alternates: {
        canonical: `/community/${id}`,
      },
    };
  } catch (error) {
    console.error('Error generating metadata for post:', error);
    return {
      title: "게시글 - 가요이 팬카페",
      description: "가요이 팬카페의 게시글입니다.",
    };
  }
}

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}