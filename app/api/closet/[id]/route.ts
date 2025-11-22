import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, userOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateClosetItemSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요').max(200, '제목은 200자 이하로 작성해주세요').optional(),
  description: z.string().optional(),
  images: z.string().optional(), // JSON string of image URLs
  season: z.enum(['spring', 'summer', 'fall', 'winter', 'all']).optional(),
  tags: z.string().optional(), // JSON string of tags
  isPublic: z.boolean().optional(),
  sourcePlatform: z.string().optional(),
  sourceDate: z.string().optional(),
  sourceLink: z.string().optional(),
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
    
    // Validate UUID format (basic check)
    if (!id || typeof id !== 'string' || id.length !== 32) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Invalid closet item ID format',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    const item = await closetOperations.getClosetItemWithDetails(id);

    if (!item) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Closet item not found',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: item,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Closet Item API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to fetch closet item',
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
    const validatedData = updateClosetItemSchema.parse(body);
    const { id } = await params;

    // Get user role from database
    const databaseUser = await userOperations.getUserProfile(user.id);
    const userRole = databaseUser?.role;

    const updatedClosetItem = await closetOperations.updateClosetItem(
      id,
      user.id,
      validatedData,
      userRole
    );

    if (!updatedClosetItem) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '옷장 아이템을 찾을 수 없거나 수정 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: updatedClosetItem,
      message: '옷장 아이템이 수정되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Closet Item PUT Error:', error);
    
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
          message: '옷장 아이템 수정 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '옷장 아이템 수정에 실패했습니다',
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

    const deletedClosetItem = await closetOperations.deleteClosetItem(id, user.id, userRole);

    if (!deletedClosetItem) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '옷장 아이템을 찾을 수 없거나 삭제 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: deletedClosetItem,
      message: '옷장 아이템이 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Closet Item DELETE Error:', error);

    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '옷장 아이템 삭제 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '옷장 아이템 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}