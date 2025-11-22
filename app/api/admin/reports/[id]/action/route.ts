import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { adminOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const reportActionSchema = z.object({
  action: z.enum(['review', 'resolve', 'dismiss']),
  reviewNotes: z.string().max(500, '리뷰 노트는 500자 이하로 작성해주세요').optional(),
  deleteContent: z.boolean().optional(),
});

export async function POST(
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

    // Check admin access
    const hasAdminAccess = await adminOperations.checkAdminAccess(user.id);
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

    const { id } = await params;
    const body = await request.json();
    const validatedData = reportActionSchema.parse(body);

    const updatedReport = await adminOperations.handleReport(
      id,
      user.id,
      validatedData.action,
      validatedData.reviewNotes,
      validatedData.deleteContent
    );

    if (!updatedReport) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '신고를 찾을 수 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: updatedReport,
      message: `신고가 ${
        validatedData.action === 'resolve' ? '처리 완료' :
        validatedData.action === 'review' ? '검토 중으로 변경' :
        '기각'
      }되었습니다`,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Admin Report Action Error:', error);
    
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
        message: '신고 처리에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}