import { NextRequest, NextResponse } from 'next/server';
import { postOperations } from '@/lib/db/operations';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '사용자 ID가 필요합니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    // Get posts by user ID
    const userPosts = await postOperations.getPosts({
      authorId: userId,
      status: 'published'
    });
    
    // Transform posts to match the expected format
    const formattedPosts = userPosts.map(post => ({
      id: post.id,
      title: post.title,
      timeAgo: formatTimeAgo(post.createdAt),
      views: post.viewCount || 0,
      likes: post.likeCount || 0,
      comments: post.commentCount || 0
    }));

    return NextResponse.json({
      posts: formattedPosts,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('User Posts GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '게시물을 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

function formatTimeAgo(date: Date | string): string {
  const now = new Date();
  const postDate = new Date(date);
  const diffInMs = now.getTime() - postDate.getTime();
  
  const seconds = Math.floor(diffInMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return `${years}년 전`;
  if (months > 0) return `${months}개월 전`;
  if (weeks > 0) return `${weeks}주 전`;
  if (days > 0) return `${days}일 전`;
  if (hours > 0) return `${hours}시간 전`;
  if (minutes > 0) return `${minutes}분 전`;
  return '방금 전';
}