import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { postOperations, userOperations } from '@/lib/db/operations';
import { ApiResponse, Post } from '@/types';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updatePostSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요').max(200, '제목은 200자 이하로 작성해주세요').optional(),
  content: z.string().min(1, '내용을 입력해주세요').optional(),
  excerpt: z.string().max(300, '요약은 300자 이하로 작성해주세요').optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  isPinned: z.boolean().optional(),
  tags: z.string().optional(),
});

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    
    // Get post from database using the string ID
    const post = await postOperations.getPostById(id);

    if (!post) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Post not found',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    const response: ApiResponse<Post> = {
      data: post,
      success: true,
      timestamp: new Date()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Post API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to fetch post',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  const startTime = Date.now();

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

    const validatedData = updatePostSchema.parse(body);

    const { id } = await params;

    // Get user role from database
    const databaseUser = await userOperations.getUserProfile(user.id);
    const userRole = databaseUser?.role;

    const updatedPost = await postOperations.updatePost(
      id,
      user.id,
      validatedData,
      userRole
    );

    if (!updatedPost) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: '게시글을 찾을 수 없거나 수정 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      data: updatedPost,
      message: '게시글이 수정되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ API PUT /posts/[id]: Error after ${duration}ms:`, error);
    console.error('❌ API PUT /posts/[id]: Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });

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

    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        {
          error: 'Forbidden',
          message: '게시글 수정 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '게시글 수정에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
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

    const deletedPost = await postOperations.deletePost(id, user.id, userRole);

    if (!deletedPost) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '게시글을 찾을 수 없거나 삭제 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: deletedPost,
      message: '게시글이 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Post DELETE Error:', error);

    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '게시글 삭제 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '게시글 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}