import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDb } from '@/lib/db';
import { likes, savedItems } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { ApiResponse, ApiError } from '@/lib/api/errors';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw ApiError.authentication();
    }

    const db = await getDb();

    // Get all user likes
    const userLikes = await db
      .select({
        postId: likes.postId,
        closetItemId: likes.closetItemId,
        commentId: likes.commentId,
        createdAt: likes.createdAt,
      })
      .from(likes)
      .where(eq(likes.userId, userId));

    // Get all user saves
    const userSaves = await db
      .select({
        postId: savedItems.postId,
        closetItemId: savedItems.closetItemId,
        collection: savedItems.collection,
        createdAt: savedItems.createdAt,
      })
      .from(savedItems)
      .where(eq(savedItems.userId, userId));

    // Group likes by type
    const groupedLikes = {
      posts: userLikes.filter(like => like.postId).map(like => like.postId).filter(Boolean),
      closetItems: userLikes.filter(like => like.closetItemId).map(like => like.closetItemId).filter(Boolean),
      comments: userLikes.filter(like => like.commentId).map(like => like.commentId).filter(Boolean),
    };

    // Group saves by type
    const groupedSaves = {
      posts: userSaves.filter(save => save.postId).map(save => save.postId).filter(Boolean),
      closetItems: userSaves.filter(save => save.closetItemId).map(save => save.closetItemId).filter(Boolean),
    };

    const interactions = {
      likes: groupedLikes,
      saves: groupedSaves,
      lastUpdated: new Date().toISOString(),
    };

    return ApiResponse.success(interactions);
  } catch (error) {
    return ApiResponse.error(error as Error);
  }
}