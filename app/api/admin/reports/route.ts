import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { adminOperations } from '@/lib/db/operations';
import { NotificationService } from '@/lib/notifications/service';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createReportSchema = z.object({
  targetType: z.enum(['post', 'closet_item', 'comment', 'user', 'general']),
  targetId: z.string().min(1, '신고 대상 ID가 필요합니다'),
  reason: z.enum(['spam', 'harassment', 'inappropriate_content', 'copyright_violation', 'fake_information', 'other']),
  description: z.string().max(500, '신고 사유는 500자 이하로 작성해주세요').optional(),
});

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as 'pending' | 'reviewing' | 'resolved' | 'dismissed' | null;
    const targetType = searchParams.get('targetType') as 'post' | 'closet_item' | 'comment' | 'user' | null;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const reports = await adminOperations.getReports({
      status: status || undefined,
      targetType: targetType || undefined,
      limit,
      offset
    });

    return NextResponse.json({
      data: reports,
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: reports.length,
        totalPages: Math.ceil(reports.length / limit),
        hasNext: reports.length === limit,
        hasPrev: offset > 0
      }
    });
  } catch (error) {
    console.error('Admin Reports GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '신고 목록을 불러오는데 실패했습니다',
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

    const validatedData = createReportSchema.parse(body);

    const reportData = {
      targetType: validatedData.targetType,
      targetId: validatedData.targetId,
      reason: validatedData.reason,
      description: validatedData.description,
      reporterId: user.id,
    };

    const newReport = await adminOperations.createReport(reportData);

    // Send notification to moderators and admins about new report
    try {
      await NotificationService.sendNewReportNotification(
        newReport.id,
        validatedData.targetType,
        validatedData.reason,
        validatedData.description || '신고된 콘텐츠'
      );
    } catch (notificationError) {
      console.error('Failed to send report notification:', notificationError);
      // Don't fail the report creation if notification fails
    }

    return NextResponse.json(
      {
        data: newReport,
        message: '신고가 접수되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Admin Reports POST Error:', error);
    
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
        message: '신고 접수에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}