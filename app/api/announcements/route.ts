import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { announcementOperations, adminOperations, userOperations } from '@/lib/db/operations';
import { NotificationService } from '@/lib/notifications/service';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createAnnouncementSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요').max(200, '제목은 200자 이하로 작성해주세요'),
  content: z.string().min(1, '내용을 입력해주세요'),
  excerpt: z.string().max(300, '요약은 300자 이하로 작성해주세요').optional(),
  isPinned: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const status = searchParams.get('status') as 'draft' | 'published' | 'archived' | null;
    const prioritizeRecency = searchParams.get('prioritizeRecency') === 'true';

    const announcements = await announcementOperations.getAnnouncements({
      limit,
      offset,
      prioritizeRecency
    });
    return NextResponse.json({
      data: announcements,
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: announcements.length,
        totalPages: Math.ceil(announcements.length / limit),
        hasNext: announcements.length === limit,
        hasPrev: offset > 0
      }
    });
  } catch (error) {
    console.error('Announcements API Error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: '공지사항을 불러오는데 실패했습니다',
        details: error instanceof Error ? error.message : 'Unknown error',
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

    // Check admin-only access for creating announcements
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
    const validatedData = createAnnouncementSchema.parse(body);

    const announcementData = {
      title: validatedData.title,
      content: validatedData.content,
      isPinned: validatedData.isPinned,
    };

    const newAnnouncement = await announcementOperations.createAnnouncement(announcementData);

    // Send notifications to all users about the new announcement
    try {
      const allUserIds = await userOperations.getAllUserIds();
      await NotificationService.sendAnnouncementNotification(
        newAnnouncement.id,
        newAnnouncement.title,
        allUserIds
      );
    } catch (notificationError) {
      console.error('❌ Failed to send announcement notifications:', notificationError);
      // Don't fail the announcement creation if notifications fail
    }

    return NextResponse.json(
      {
        data: newAnnouncement,
        message: '공지사항이 작성되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Announcements POST Error:', error);
    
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
        message: '공지사항 작성에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}