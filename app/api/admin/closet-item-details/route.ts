import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, adminOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createClosetItemDetailSchema = z.object({
  closetItemId: z.string().min(1, '옷장 아이템을 선택해주세요'),
  name: z.string().min(1, '아이템 이름을 입력해주세요').max(200, '이름은 200자 이하로 작성해주세요'),
  category: z.enum(['상의', '하의', '신발', '아우터', '원피스', '액세서리', '가방', '모자', '기타'], {
    errorMap: () => ({ message: '카테고리를 선택해주세요' })
  }),
  brand: z.string().max(100, '브랜드명은 100자 이하로 작성해주세요').optional(),
  image: z.string().optional(), // Base64 image data
  purchaseLink: z.string().url('올바른 URL을 입력해주세요').optional().or(z.literal('')),
  isDiscontinued: z.boolean().default(false),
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
    const validatedData = createClosetItemDetailSchema.parse(body);

    const itemDetailData = {
      closetItemId: validatedData.closetItemId,
      name: validatedData.name,
      category: validatedData.category,
      brand: validatedData.brand || null,
      description: null,
      image: validatedData.image || null,
      purchaseLink: (validatedData.purchaseLink && validatedData.purchaseLink !== '') 
        ? validatedData.purchaseLink 
        : null,
      isDiscontinued: validatedData.isDiscontinued,
      price: null,
      color: null,
      size: null,
      material: null,
    };

    const newItemDetail = await closetOperations.addClosetItemDetail(itemDetailData);

    return NextResponse.json(
      {
        data: newItemDetail,
        message: '옷장 아이템 상세정보가 추가되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Closet Item Detail POST Error:', error);
    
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
        message: '옷장 아이템 상세정보 추가에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}