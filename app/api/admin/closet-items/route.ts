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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const limit = parseInt(searchParams.get('limit') || '50');

    // Get closet items for admin dropdown selection
    const items = await closetOperations.getClosetItems({
      search,
      limit,
      isPublic: undefined, // Include both public and private items for admin
    });

    // Format for dropdown selection
    const formattedItems = items.map(item => ({
      id: item.id,
      title: item.title,
      images: item.images,
      createdAt: item.createdAt,
      isPublic: item.isPublic,
      // Get first image as thumbnail
      thumbnail: Array.isArray(item.images) && item.images.length > 0 
        ? item.images[0] 
        : null
    }));

    return NextResponse.json({
      data: formattedItems,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Admin Closet Items API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: '옷장 아이템 목록을 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}