import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { notificationPreferencesOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updatePreferencesSchema = z.object({
  preferences: z.array(z.object({
    type: z.enum(['POST_LIKE', 'POST_COMMENT', 'COMMENT_REPLY', 'WARDROBE_NEW', 'ANNOUNCEMENT', 'SYSTEM_ALERT', 'MODERATION_ACTION', 'AFFILIATE_RESPONSE', 'REPORT_STATUS_UPDATE', 'CLOSET_LIKE', 'CLOSET_COMMENT']),
    enabled: z.boolean(),
    inApp: z.boolean(),
    email: z.boolean(),
  })),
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

    const preferences = await notificationPreferencesOperations.getUserPreferences(user.id);

    // Convert to a more usable format for the frontend
    const preferencesMap: Record<string, any> = {};
    preferences.forEach(pref => {
      preferencesMap[pref.type] = {
        enabled: pref.enabled,
        inApp: pref.inApp,
        email: pref.email,
      };
    });

    // Fill in defaults for any missing preferences
    const defaultTypes = [
      'POST_LIKE', 'POST_COMMENT', 'COMMENT_REPLY', 'WARDROBE_NEW',
      'ANNOUNCEMENT', 'SYSTEM_ALERT', 'MODERATION_ACTION', 
      'AFFILIATE_RESPONSE', 'REPORT_STATUS_UPDATE', 'CLOSET_LIKE', 'CLOSET_COMMENT'
    ];

    defaultTypes.forEach(type => {
      if (!preferencesMap[type]) {
        preferencesMap[type] = {
          enabled: true,  // Default to enabled
          inApp: true,    // Default to in-app notifications
          email: false,   // Default to no email notifications
        };
      }
    });

    return NextResponse.json({
      data: {
        preferences: preferencesMap,
        lastUpdated: preferences.length > 0 ? Math.max(...preferences.map(p => new Date(p.updatedAt).getTime())) : null,
      },
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Notification Preferences GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '알림 설정을 불러오는데 실패했습니다',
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

    // Initialize default preferences for new user
    const preferences = await notificationPreferencesOperations.initializeDefaultPreferences(user.id);

    return NextResponse.json(
      {
        data: preferences,
        message: '기본 알림 설정이 초기화되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Notification Preferences POST Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '알림 설정 초기화에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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
    const validatedData = updatePreferencesSchema.parse(body);

    const updatedPreferences = await notificationPreferencesOperations.updateUserPreferences(
      user.id, 
      validatedData.preferences.map(pref => ({
        type: pref.type,
        enabled: pref.enabled,
        inApp: pref.inApp,
        email: pref.email,
      }))
    );

    // Convert back to map format for response
    const preferencesMap: Record<string, any> = {};
    updatedPreferences.forEach(pref => {
      preferencesMap[pref.type] = {
        enabled: pref.enabled,
        inApp: pref.inApp,
        email: pref.email,
      };
    });

    return NextResponse.json({
      data: {
        preferences: preferencesMap,
        updated: updatedPreferences.length,
      },
      message: '알림 설정이 업데이트되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Notification Preferences PUT Error:', error);
    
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
        message: '알림 설정 업데이트에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}