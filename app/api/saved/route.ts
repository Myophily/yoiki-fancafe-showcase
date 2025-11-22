import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDb } from '@/lib/db';
import { savedItems, posts, closetItems, users } from '@/lib/db/schema';
import { and, eq, sql, isNotNull } from 'drizzle-orm';
import { ApiResponse, ApiError } from '@/lib/api/errors';
import { extractFirstImageFromHTML } from '@/lib/images';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const toggleSaveSchema = z.object({
  targetType: z.enum(['post', 'closet']),
  targetId: z.union([z.string(), z.number()]).transform(val => String(val)),
  collection: z.string().optional().default('default'),
});

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw ApiError.authentication();
    }

    const body = await request.json();
    const validation = toggleSaveSchema.safeParse(body);
    if (!validation.success) {
      throw ApiError.validation('Invalid request body', validation.error.errors);
    }

    const { targetType, targetId, collection } = validation.data;

    // Check if save already exists
    const db = await getDb();
    const existingSave = await db
      .select()
      .from(savedItems)
      .where(
        and(
          eq(savedItems.userId, userId),
          targetType === 'post' ? eq(savedItems.postId, targetId) : eq(savedItems.closetItemId, targetId)
        )
      )
      .limit(1);

    if (existingSave.length > 0) {
      return ApiResponse.success({ saved: true }, 'Already saved', 200);
    }

    // Create the save
    const saveData: any = {
      userId,
      collection,
      postId: targetType === 'post' ? targetId : null,
      closetItemId: targetType === 'closet' ? targetId : null,
    };

    await db.insert(savedItems).values(saveData);

    // Update save count for closet items (posts don't have saveCount)
    if (targetType === 'closet') {
      await db.update(closetItems)
        .set({ saveCount: sql`${closetItems.saveCount} + 1` })
        .where(eq(closetItems.id, targetId));
    }

    return ApiResponse.success({ saved: true }, 'Item saved successfully', 201);
  } catch (error) {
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
    const validation = toggleSaveSchema.safeParse(body);
    if (!validation.success) {
      throw ApiError.validation('Invalid request body', validation.error.errors);
    }

    const { targetType, targetId } = validation.data;

    // Check if save exists before deleting
    const db = await getDb();
    const existingSave = await db
      .select()
      .from(savedItems)
      .where(
        and(
          eq(savedItems.userId, userId),
          targetType === 'post' ? eq(savedItems.postId, targetId) : eq(savedItems.closetItemId, targetId)
        )
      )
      .limit(1);

    if (existingSave.length === 0) {
      return ApiResponse.success({ saved: false }, 'Already not saved', 200);
    }

    // Delete the save
    await db
      .delete(savedItems)
      .where(
        and(
          eq(savedItems.userId, userId),
          targetType === 'post' ? eq(savedItems.postId, targetId) : eq(savedItems.closetItemId, targetId)
        )
      );

    // Update save count for closet items
    if (targetType === 'closet') {
      await db.update(closetItems)
        .set({ saveCount: sql`${closetItems.saveCount} - 1` })
        .where(eq(closetItems.id, targetId));
    }

    return ApiResponse.success({ saved: false }, 'Item unsaved successfully');
  } catch (error) {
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
    const targetType = searchParams.get('targetType') as 'post' | 'closet' | null;
    const targetId = searchParams.get('targetId');
    const collection = searchParams.get('collection') || 'default';

    if (targetType && targetId) {
      // Check specific save status
      const db = await getDb();
      const userSave = await db
        .select()
        .from(savedItems)
        .where(
          and(
            eq(savedItems.userId, userId),
            targetType === 'post' ? eq(savedItems.postId, targetId) : eq(savedItems.closetItemId, targetId)
          )
        )
        .limit(1);

      return ApiResponse.success({ saved: userSave.length > 0 });
    } else {
      // Get all saved items for user with full data
      const db = await getDb();
      
      // Get saved posts with post data
      const savedPostsRaw = await db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          excerpt: posts.excerpt,
          type: posts.type,
          authorId: posts.authorId,
          viewCount: posts.viewCount,
          likeCount: posts.likeCount,
          commentCount: posts.commentCount,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
          savedAt: savedItems.createdAt,
          author: {
            id: users.id,
            displayName: users.displayName,
            username: users.username,
            profileImage: users.profileImage,
          },
        })
        .from(savedItems)
        .innerJoin(posts, eq(savedItems.postId, posts.id))
        .leftJoin(users, eq(posts.authorId, users.id))
        .where(and(
          eq(savedItems.userId, userId),
          isNotNull(savedItems.postId)
        ))
        .orderBy(savedItems.createdAt);

      // Transform saved posts to include images extracted from content
      const savedPosts = savedPostsRaw.map(post => {
        const firstImage = extractFirstImageFromHTML(post.content);
        return {
          ...post,
          images: firstImage ? [firstImage] : []
        };
      });

      // Get saved closet items with closet data  
      const savedClosetItems = await db
        .select({
          id: closetItems.id,
          title: closetItems.title,
          description: closetItems.description,
          images: closetItems.images,
          season: closetItems.season,
          likeCount: closetItems.likeCount,
          saveCount: closetItems.saveCount,
          createdAt: closetItems.createdAt,
          updatedAt: closetItems.updatedAt,
          savedAt: savedItems.createdAt,
        })
        .from(savedItems)
        .innerJoin(closetItems, eq(savedItems.closetItemId, closetItems.id))
        .where(and(
          eq(savedItems.userId, userId),
          isNotNull(savedItems.closetItemId)
        ))
        .orderBy(savedItems.createdAt);

      const groupedSaves = {
        posts: savedPosts,
        closetItems: savedClosetItems,
      };

      return ApiResponse.success(groupedSaves);
    }
  } catch (error) {
    return ApiResponse.error(error as Error);
  }
}