import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { commentOperations, postOperations, closetOperations } from '@/lib/db/operations';
import { NotificationService } from '@/lib/notifications/service';
import { getDb } from '@/lib/db';
import { comments, posts, closetItems } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

// Validation schemas
const createCommentSchema = z.object({
  content: z.string().min(1, '댓글 내용을 입력해주세요').max(1000, '댓글은 1000자 이하로 작성해주세요'),
  postId: z.string().optional(),
  closetItemId: z.string().optional(),
  parentCommentId: z.string().optional(),
}).refine(data => data.postId || data.closetItemId, {
  message: 'postId 또는 closetItemId 중 하나는 필수입니다'
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    const closetItemId = searchParams.get('closetItemId');
    const parentId = searchParams.get('parentId') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!postId && !closetItemId) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: 'postId 또는 closetItemId가 필요합니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    const targetType = postId ? 'post' : 'closetItem';
    const targetId = postId || closetItemId!;

    const comments = await commentOperations.getComments(targetType, targetId, {
      parentId,
      limit,
      offset
    });

    return NextResponse.json({
      data: comments,
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: comments.length,
        totalPages: Math.ceil(comments.length / limit),
        hasNext: comments.length === limit,
        hasPrev: offset > 0
      }
    });
  } catch (error) {
    console.error('Comments GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '댓글을 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json(
        { 
          error: 'Unauthorized', 
          message: '로그인이 필요합니다',
          statusCode: 401,
          timestamp: new Date()
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = createCommentSchema.parse(body);

    const commentData = {
      content: validatedData.content,
      authorId: user.id,
      postId: validatedData.postId || null,
      closetItemId: validatedData.closetItemId || null,
      parentCommentId: validatedData.parentCommentId || null,
    };

    const newComment = await commentOperations.createComment(commentData);

    // Send notifications asynchronously
    try {
      const commenterDisplayName = user.firstName || user.username || '익명';
      
      if (validatedData.parentCommentId) {
        // This is a reply to another comment - send COMMENT_REPLY notification
        const db = await getDb();
        const parentCommentResult = await db
          .select({ authorId: comments.authorId })
          .from(comments)
          .where(eq(comments.id, validatedData.parentCommentId))
          .limit(1);
          
        if (parentCommentResult.length > 0 && parentCommentResult[0].authorId !== user.id) {
          // Get post/closet item title for context
          let itemTitle = '';
          if (validatedData.postId) {
            const postResult = await db
              .select({ title: posts.title })
              .from(posts)
              .where(eq(posts.id, validatedData.postId))
              .limit(1);
            itemTitle = postResult[0]?.title || '게시물';
          } else if (validatedData.closetItemId) {
            const closetResult = await db
              .select({ title: closetItems.title })
              .from(closetItems)
              .where(eq(closetItems.id, validatedData.closetItemId))
              .limit(1);
            itemTitle = closetResult[0]?.title || '옷장 아이템';
          }
          
          await NotificationService.sendCommentReplyNotification(
            validatedData.postId || validatedData.closetItemId!,
            itemTitle,
            parentCommentResult[0].authorId,
            commenterDisplayName
          );
        }
      } else {
        // This is a direct comment - send POST_COMMENT or CLOSET_COMMENT notification
        const db = await getDb();
        if (validatedData.postId) {
          const postResult = await db
            .select({ title: posts.title, authorId: posts.authorId })
            .from(posts)
            .where(eq(posts.id, validatedData.postId))
            .limit(1);
          
          if (postResult.length > 0 && postResult[0].authorId !== user.id) {
            await NotificationService.sendPostCommentNotification(
              validatedData.postId,
              postResult[0].title,
              postResult[0].authorId,
              commenterDisplayName
            );
          }
        } else if (validatedData.closetItemId) {
          // Closet comment notifications have been disabled per requirements
        }
      }
    } catch (notificationError) {
      console.error('Failed to send comment notification:', notificationError);
      // Don't fail the comment creation if notification fails
    }

    return NextResponse.json(
      {
        data: newComment,
        message: '댓글이 작성되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Comments POST Error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Validation Error', 
          message: error.errors[0].message,
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '댓글 작성에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}