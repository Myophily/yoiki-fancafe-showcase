import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, adminOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createSimilarItemSchema = z.object({
  originalItemId: z.string().min(1, '원본 아이템을 선택해주세요'),
  name: z.string().min(1, '대체 아이템 이름을 입력해주세요').max(200, '이름은 200자 이하로 작성해주세요'),
  brand: z.string().min(1, '브랜드명을 입력해주세요').max(100, '브랜드명은 100자 이하로 작성해주세요'),
  purchaseLink: z.string().url('올바른 구매 링크를 입력해주세요'),
  image: z.string().optional(), // Base64 image data
});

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

    // Check if user has admin-only access
    const hasAdminAccess = await adminOperations.checkAdminOnlyAccess(user.id);
    if (!hasAdminAccess) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '관리자 권한이 필요합니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createSimilarItemSchema.parse(body);

    const similarItemData = {
      originalItemId: validatedData.originalItemId,
      name: validatedData.name,
      brand: validatedData.brand,
      purchaseLink: validatedData.purchaseLink,
      image: validatedData.image || null,
      price: null,
      description: null,
    };

    const newSimilarItem = await closetOperations.addSimilarItem(similarItemData);

    return NextResponse.json(
      {
        data: newSimilarItem,
        message: '유사 아이템이 추가되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Similar Item POST Error:', error);
    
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
        message: '유사 아이템 추가에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}