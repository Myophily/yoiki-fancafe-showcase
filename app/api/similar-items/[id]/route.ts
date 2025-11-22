import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, userOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateSimilarItemSchema = z.object({
  name: z.string().min(1, '대체 아이템 이름을 입력해주세요').max(200, '이름은 200자 이하로 작성해주세요').optional(),
  brand: z.string().min(1, '브랜드명을 입력해주세요').max(100, '브랜드명은 100자 이하로 작성해주세요').optional(),
  purchaseLink: z.string().url('올바른 구매 링크를 입력해주세요').optional(),
  image: z.string().optional(),
  price: z.string().optional(),
  description: z.string().optional(),
});

interface RouteParams {
  params: {
    id: string;
  };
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
    const validatedData = updateSimilarItemSchema.parse(body);
    const { id } = await params;

    // Get user role from database
    const databaseUser = await userOperations.getUserProfile(user.id);
    const userRole = databaseUser?.role;

    // Clean up data
    const cleanedData = {
      ...validatedData,
      purchaseLink: validatedData.purchaseLink || null,
      image: validatedData.image || null,
      price: validatedData.price || null,
      description: validatedData.description || null,
    };

    const updatedSimilarItem = await closetOperations.updateSimilarItem(
      id,
      user.id,
      cleanedData,
      userRole
    );

    if (!updatedSimilarItem) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '유사 아이템을 찾을 수 없거나 수정 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: updatedSimilarItem,
      message: '유사 아이템이 수정되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Similar Item PUT Error:', error);
    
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
          message: '유사 아이템 수정 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '유사 아이템 수정에 실패했습니다',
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

    const deletedSimilarItem = await closetOperations.deleteSimilarItem(id, user.id, userRole);

    if (!deletedSimilarItem) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '유사 아이템을 찾을 수 없거나 삭제 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: deletedSimilarItem,
      message: '유사 아이템이 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Similar Item DELETE Error:', error);

    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '유사 아이템 삭제 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '유사 아이템 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}