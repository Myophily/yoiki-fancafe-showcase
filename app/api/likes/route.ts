import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { getDb } from '@/lib/db';
import { likes, posts, closetItems, comments } from '@/lib/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { ApiResponse, ApiError } from '@/lib/api/errors';
import { NotificationService } from '@/lib/notifications/service';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const toggleLikeSchema = z.object({
  targetType: z.enum(['post', 'closet', 'comment']),
  targetId: z.union([z.string(), z.number()]).transform(val => String(val)),
});

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw ApiError.authentication();
    }

    const body = await request.json();

    const validation = toggleLikeSchema.safeParse(body);
    if (!validation.success) {
      console.error('[POST /api/likes] Validation failed:', validation.error.errors);
      throw ApiError.validation('Invalid request body', validation.error.errors);
    }

    const { targetType, targetId } = validation.data;

    const db = await getDb();
    
    // Validate that the target exists before proceeding
    if (targetType === 'closet') {
      const targetExists = await db
        .select({ id: closetItems.id })
        .from(closetItems)
        .where(eq(closetItems.id, targetId))
        .limit(1);
      
      if (targetExists.length === 0) {
        console.error('[POST /api/likes] Closet item not found:', targetId);
        throw ApiError.notFound(`Closet item with ID ${targetId} not found`);
      }
    } else if (targetType === 'post') {
      const targetExists = await db
        .select({ id: posts.id })
        .from(posts)
        .where(eq(posts.id, targetId))
        .limit(1);
      
      if (targetExists.length === 0) {
        console.error('[POST /api/likes] Post not found:', targetId);
        throw ApiError.notFound(`Post with ID ${targetId} not found`);
      }
    }

    // Check if like already exists
    let whereCondition;
    if (targetType === 'post') {
      whereCondition = and(eq(likes.userId, userId), eq(likes.postId, targetId));
    } else if (targetType === 'closet') {
      whereCondition = and(eq(likes.userId, userId), eq(likes.closetItemId, targetId));
    } else {
      whereCondition = and(eq(likes.userId, userId), eq(likes.commentId, targetId));
    }

    const existingLike = await db
      .select()
      .from(likes)
      .where(whereCondition)
      .limit(1);

    if (existingLike.length > 0) {
      return ApiResponse.success({ liked: true }, 'Already liked', 200);
    }

    // Create the like
    const likeData: any = {
      userId,
      postId: targetType === 'post' ? targetId : null,
      closetItemId: targetType === 'closet' ? targetId : null,
      commentId: targetType === 'comment' ? targetId : null,
    };

    await db.insert(likes).values(likeData);

    // Update like count in the target table
    try {
      if (targetType === 'post') {
        await db.update(posts)
          .set({ likeCount: sql`${posts.likeCount} + 1` })
          .where(eq(posts.id, targetId));
      } else if (targetType === 'closet') {
        await db.update(closetItems)
          .set({ likeCount: sql`${closetItems.likeCount} + 1` })
          .where(eq(closetItems.id, targetId));
      } else if (targetType === 'comment') {
        await db.update(comments)
          .set({ likeCount: sql`${comments.likeCount} + 1` })
          .where(eq(comments.id, targetId));
      }
    } catch (updateError) {
      console.error('[POST /api/likes] Failed to update like count:', updateError);
      // Still return success since the like was created, just log the error
    }

    // Send like notifications asynchronously
    try {
      const user = await currentUser();
      const likerDisplayName = user?.firstName || user?.username || '익명';
      
      if (targetType === 'post') {
        const post = await db
          .select({ title: posts.title, authorId: posts.authorId })
          .from(posts)
          .where(eq(posts.id, targetId))
          .limit(1);
        
        if (post.length > 0 && post[0].authorId !== userId) {
          await NotificationService.sendPostLikeNotification(
            targetId,
            post[0].title,
            post[0].authorId,
            likerDisplayName
          );
        }
      } else if (targetType === 'closet') {
        // Closet like notifications have been disabled per requirements
      }
    } catch (notificationError) {
      console.error('Failed to send like notification:', notificationError);
      // Don't fail the like creation if notification fails
    }

    return ApiResponse.success({ liked: true }, 'Like added successfully', 201);
  } catch (error) {
    console.error('[POST /api/likes] Error:', error);
    return ApiResponse.error(error as Error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw ApiError.authentication();
    }

    const body = await request.json();

    const validation = toggleLikeSchema.safeParse(body);
    if (!validation.success) {
      console.error('[DELETE /api/likes] Validation failed:', validation.error.errors);
      throw ApiError.validation('Invalid request body', validation.error.errors);
    }

    const { targetType, targetId } = validation.data;

    const db = await getDb();
    let whereCondition;
    if (targetType === 'post') {
      whereCondition = and(eq(likes.userId, userId), eq(likes.postId, targetId));
    } else if (targetType === 'closet') {
      whereCondition = and(eq(likes.userId, userId), eq(likes.closetItemId, targetId));
    } else {
      whereCondition = and(eq(likes.userId, userId), eq(likes.commentId, targetId));
    }

    // Check if like exists before deleting
    const existingLike = await db
      .select()
      .from(likes)
      .where(whereCondition)
      .limit(1);

    if (existingLike.length === 0) {
      return ApiResponse.success({ liked: false }, 'Already not liked', 200);
    }

    // Delete the like
    await db
      .delete(likes)
      .where(whereCondition);

    // Update like count in the target table
    try {
      if (targetType === 'post') {
        await db.update(posts)
          .set({ likeCount: sql`${posts.likeCount} - 1` })
          .where(eq(posts.id, targetId));
      } else if (targetType === 'closet') {
        await db.update(closetItems)
          .set({ likeCount: sql`${closetItems.likeCount} - 1` })
          .where(eq(closetItems.id, targetId));
      } else if (targetType === 'comment') {
        await db.update(comments)
          .set({ likeCount: sql`${comments.likeCount} - 1` })
          .where(eq(comments.id, targetId));
      }
    } catch (updateError) {
      console.error('[DELETE /api/likes] Failed to update like count:', updateError);
      // Still return success since the like was deleted, just log the error
    }

    return ApiResponse.success({ liked: false }, 'Like removed successfully');
  } catch (error) {
    console.error('[DELETE /api/likes] Error:', error);
    return ApiResponse.error(error as Error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw ApiError.authentication();
    }

    const { searchParams } = new URL(request.url);
    const targetType = searchParams.get('targetType') as 'post' | 'closet' | 'comment' | null;
    const targetId = searchParams.get('targetId');

    if (!targetType || !targetId) {
      throw ApiError.validation('targetType and targetId are required');
    }

    const db = await getDb();
    let whereCondition;
    if (targetType === 'post') {
      whereCondition = and(eq(likes.userId, userId), eq(likes.postId, targetId));
    } else if (targetType === 'closet') {
      whereCondition = and(eq(likes.userId, userId), eq(likes.closetItemId, targetId));
    } else {
      whereCondition = and(eq(likes.userId, userId), eq(likes.commentId, targetId));
    }

    const userLike = await db
      .select()
      .from(likes)
      .where(whereCondition)
      .limit(1);

    return ApiResponse.success({ liked: userLike.length > 0 });
  } catch (error) {
    return ApiResponse.error(error as Error);
  }
}