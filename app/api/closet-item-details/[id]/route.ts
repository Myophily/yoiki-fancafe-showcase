import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, userOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateClosetItemDetailSchema = z.object({
  name: z.string().min(1, '아이템 이름을 입력해주세요').max(200, '이름은 200자 이하로 작성해주세요').optional(),
  category: z.enum(['상의', '하의', '신발', '아우터', '원피스', '액세서리', '가방', '모자', '기타']).optional(),
  brand: z.string().max(100, '브랜드명은 100자 이하로 작성해주세요').optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  purchaseLink: z.string().url('올바른 URL을 입력해주세요').optional().or(z.literal('')),
  isDiscontinued: z.boolean().optional(),
  price: z.string().optional(),
  color: z.string().optional(),
  size: z.string().optional(),
  material: z.string().optional(),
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
    const validatedData = updateClosetItemDetailSchema.parse(body);
    const { id } = await params;

    // Get user role from database
    const databaseUser = await userOperations.getUserProfile(user.id);
    const userRole = databaseUser?.role;

    // Clean up purchaseLink
    const cleanedData = {
      ...validatedData,
      purchaseLink: (validatedData.purchaseLink && validatedData.purchaseLink !== '') 
        ? validatedData.purchaseLink 
        : null,
    };

    const updatedItemDetail = await closetOperations.updateClosetItemDetail(
      id,
      user.id,
      cleanedData,
      userRole
    );

    if (!updatedItemDetail) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '옷장 아이템 상세정보를 찾을 수 없거나 수정 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: updatedItemDetail,
      message: '옷장 아이템 상세정보가 수정되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Closet Item Detail PUT Error:', error);
    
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
          message: '옷장 아이템 상세정보 수정 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '옷장 아이템 상세정보 수정에 실패했습니다',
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

    const deletedItemDetail = await closetOperations.deleteClosetItemDetail(id, user.id, userRole);

    if (!deletedItemDetail) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '옷장 아이템 상세정보를 찾을 수 없거나 삭제 권한이 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: deletedItemDetail,
      message: '옷장 아이템 상세정보가 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Closet Item Detail DELETE Error:', error);

    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '옷장 아이템 상세정보 삭제 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '옷장 아이템 상세정보 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}