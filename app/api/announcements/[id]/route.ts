import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { announcementOperations, userOperations, adminOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateAnnouncementSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요').max(200, '제목은 200자 이하로 작성해주세요').optional(),
  content: z.string().min(1, '내용을 입력해주세요').optional(),
  isPinned: z.boolean().optional(),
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
    
    // Get announcement from database by ID
    const announcement = await announcementOperations.getAnnouncementById(id);

    if (!announcement) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Announcement not found',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: announcement,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Announcement API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to fetch announcement',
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

    // Check admin-only access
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
    const validatedData = updateAnnouncementSchema.parse(body);
    const { id } = await params;

    const updatedAnnouncement = await announcementOperations.updateAnnouncement(
      id,
      validatedData
    );

    if (!updatedAnnouncement) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '공지사항을 찾을 수 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: updatedAnnouncement,
      message: '공지사항이 수정되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Announcement PUT Error:', error);
    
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
        message: '공지사항 수정에 실패했습니다',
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

    // Check admin-only access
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

    const { id } = await params;

    const deletedAnnouncement = await announcementOperations.deleteAnnouncement(id);

    if (!deletedAnnouncement) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '공지사항을 찾을 수 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: deletedAnnouncement,
      message: '공지사항이 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Announcement DELETE Error:', error);

    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '공지사항 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}