import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { userOperations } from '@/lib/db/operations';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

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

    // Validate required data
    const email = user.emailAddresses[0]?.emailAddress;
    if (!email) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '사용자 이메일이 필요합니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    const userData = {
      id: user.id,
      email: email,
      username: user.username || undefined,
      displayName: user.fullName || undefined,
      profileImage: user.imageUrl || undefined,
    };

    // Sync user data from Clerk to our database
    const syncedUser = await userOperations.syncUser(userData);

    return NextResponse.json({
      data: syncedUser,
      message: '사용자 정보가 동기화되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('❌ User Sync Error:', error);
    console.error('Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '사용자 동기화에 실패했습니다',
        details: error instanceof Error ? error.message : String(error),
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}