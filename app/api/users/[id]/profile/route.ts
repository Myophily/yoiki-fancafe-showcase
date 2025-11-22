import { NextRequest, NextResponse } from 'next/server';
import { userOperations } from '@/lib/db/operations';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '사용자 ID가 필요합니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    const userProfile = await userOperations.getUserProfile(userId);
    
    if (!userProfile) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '사용자를 찾을 수 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    // Return only public profile information
    const publicProfile = {
      id: userProfile.id,
      displayName: userProfile.displayName,
      username: userProfile.username,
      bio: userProfile.bio,
      avatar: userProfile.profileImage,
      createdAt: userProfile.createdAt,
      role: userProfile.role
    };

    return NextResponse.json({
      user: publicProfile,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('User Profile GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '프로필을 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}