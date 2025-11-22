import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, adminOperations } from '@/lib/db/operations';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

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

    // Get discontinued items from database
    const discontinuedItems = await closetOperations.getDiscontinuedItems();

    return NextResponse.json({
      data: discontinuedItems,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Discontinued Items API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: '단종 아이템 목록을 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}