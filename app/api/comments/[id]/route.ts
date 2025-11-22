import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { commentOperations, userOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateCommentSchema = z.object({
  content: z.string().min(1, '댓글 내용을 입력해주세요').max(1000, '댓글은 1000자 이하로 작성해주세요'),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const validatedData = updateCommentSchema.parse(body);
    const { id } = await params;

    // Get user role from database
    const databaseUser = await userOperations.getUserProfile(user.id);
    const userRole = databaseUser?.role;

    const updatedComment = await commentOperations.updateComment(
      id,
      user.id,
      validatedData.content,
      userRole
    );

    if (!updatedComment) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '댓글을 찾을 수 없거나 수정 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: updatedComment,
      message: '댓글이 수정되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Comment PUT Error:', error);
    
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
        message: '댓글 수정에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = await params;

    // Get user role from database
    const databaseUser = await userOperations.getUserProfile(user.id);
    const userRole = databaseUser?.role;

    const deletedComment = await commentOperations.deleteComment(id, user.id, userRole);

    if (!deletedComment) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '댓글을 찾을 수 없거나 삭제 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: deletedComment,
      message: '댓글이 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Comment DELETE Error:', error);

    if (error instanceof Error && error.message === 'Comment not found or unauthorized') {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '댓글을 찾을 수 없거나 삭제 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '댓글 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}