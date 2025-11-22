import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { notificationOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createNotificationSchema = z.object({
  userId: z.string().min(1, '사용자 ID가 필요합니다'),
  type: z.enum(['POST_LIKE', 'POST_COMMENT', 'COMMENT_REPLY', 'WARDROBE_NEW', 'ANNOUNCEMENT', 'SYSTEM_ALERT', 'MODERATION_ACTION', 'AFFILIATE_RESPONSE', 'REPORT_STATUS_UPDATE']),
  title: z.string().min(1, '제목이 필요합니다').max(200, '제목은 200자 이하로 작성해주세요'),
  message: z.string().min(1, '메시지가 필요합니다').max(500, '메시지는 500자 이하로 작성해주세요'),
  data: z.string().optional(),
  actionUrl: z.string().optional(),
});

const markAsReadSchema = z.object({
  notificationId: z.string().min(1, '알림 ID가 필요합니다'),
});

const markAllAsReadSchema = z.object({
  userId: z.string().min(1, '사용자 ID가 필요합니다'),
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

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const isRead = searchParams.get('isRead');
    const type = searchParams.get('type');
    const unreadCountOnly = searchParams.get('unreadCountOnly') === 'true';

    // If only requesting unread count
    if (unreadCountOnly) {
      const unreadCount = await notificationOperations.getUnreadCount(user.id);
      return NextResponse.json({
        data: { unreadCount },
        success: true,
        timestamp: new Date()
      });
    }

    const filters: any = { limit, offset };
    
    if (isRead !== null) {
      filters.isRead = isRead === 'true';
    }
    if (type) {
      filters.type = type;
    }

    const notifications = await notificationOperations.getUserNotifications(user.id, filters);
    const unreadCount = await notificationOperations.getUnreadCount(user.id);

    return NextResponse.json({
      data: {
        notifications,
        unreadCount,
        pagination: {
          page: Math.floor(offset / limit) + 1,
          limit,
          total: notifications.length,
          totalPages: Math.ceil(notifications.length / limit),
          hasNext: notifications.length === limit,
          hasPrev: offset > 0
        }
      },
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Notifications GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '알림을 불러오는데 실패했습니다',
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
    const validatedData = createNotificationSchema.parse(body);

    // Create notification data
    const notificationData = {
      userId: validatedData.userId,
      type: validatedData.type,
      title: validatedData.title,
      message: validatedData.message,
      data: validatedData.data || null,
      actionUrl: validatedData.actionUrl || null,
      isRead: false,
    };

    const newNotification = await notificationOperations.createNotification(notificationData);

    return NextResponse.json(
      {
        data: newNotification,
        message: '알림이 생성되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Notifications POST Error:', error);
    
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
        message: '알림 생성에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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
    const action = body.action;

    if (action === 'markAsRead') {
      const validatedData = markAsReadSchema.parse(body);
      
      // Verify the notification belongs to the current user
      const notification = await notificationOperations.getNotificationById(validatedData.notificationId);
      if (!notification || notification.userId !== user.id) {
        return NextResponse.json(
          { 
            error: 'Forbidden', 
            message: '해당 알림에 접근할 권한이 없습니다',
            statusCode: 403,
            timestamp: new Date()
          },
          { status: 403 }
        );
      }

      const updatedNotification = await notificationOperations.markAsRead(validatedData.notificationId);
      
      return NextResponse.json({
        data: updatedNotification,
        message: '알림을 읽음으로 표시했습니다',
        success: true,
        timestamp: new Date()
      });
    } else if (action === 'markAllAsRead') {
      const validatedData = markAllAsReadSchema.parse(body);
      
      // Verify the user is marking their own notifications
      if (validatedData.userId !== user.id) {
        return NextResponse.json(
          { 
            error: 'Forbidden', 
            message: '다른 사용자의 알림을 수정할 권한이 없습니다',
            statusCode: 403,
            timestamp: new Date()
          },
          { status: 403 }
        );
      }

      const updatedNotifications = await notificationOperations.markAllAsRead(user.id);
      
      return NextResponse.json({
        data: updatedNotifications,
        message: '모든 알림을 읽음으로 표시했습니다',
        success: true,
        timestamp: new Date()
      });
    } else {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '지원하지 않는 액션입니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Notifications PATCH Error:', error);
    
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
        message: '알림 업데이트에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const notificationId = searchParams.get('notificationId');

    // Handle bulk deletion (delete all notifications for the user)
    if (!notificationId) {
      const deletedCount = await notificationOperations.deleteAllUserNotifications(user.id);

      return NextResponse.json({
        data: { deletedCount },
        message: `${deletedCount}개의 알림이 삭제되었습니다`,
        success: true,
        timestamp: new Date()
      });
    }

    // Handle individual notification deletion
    // Verify the notification belongs to the current user
    const notification = await notificationOperations.getNotificationById(notificationId);
    if (!notification || notification.userId !== user.id) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '해당 알림에 접근할 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    const deletedNotification = await notificationOperations.deleteNotification(notificationId);

    return NextResponse.json({
      data: deletedNotification,
      message: '알림이 삭제되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Notifications DELETE Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '알림 삭제에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}