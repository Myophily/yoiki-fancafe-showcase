import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { userOperations } from '@/lib/db/operations';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

// Get profile sync status and differences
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

    // Get current Clerk profile data
    const clerkData = {
      email: user.emailAddresses[0]?.emailAddress || '',
      username: user.username || undefined,
      displayName: user.fullName || undefined,
      profileImage: user.imageUrl || undefined,
    };

    // Check profile differences
    const syncStatus = await userOperations.getProfileDifferences(user.id, clerkData);
    
    // Get database user info
    const databaseUser = await userOperations.getUserProfile(user.id);

    return NextResponse.json({
      data: {
        userId: user.id,
        syncStatus,
        clerkProfile: clerkData,
        databaseProfile: databaseUser ? {
          email: databaseUser.email,
          username: databaseUser.username,
          displayName: databaseUser.displayName,
          profileImage: databaseUser.profileImage,
          bio: databaseUser.bio,
          role: databaseUser.role,
          lastUpdated: databaseUser.updatedAt,
        } : null,
        recommendations: generateSyncRecommendations(syncStatus, clerkData, databaseUser),
      },
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Sync Status Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '동기화 상태를 확인하는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

// Force profile sync with specific strategy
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
    const { strategy = 'merge' } = body;

    if (!['clerk-wins', 'database-wins', 'merge'].includes(strategy)) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '유효하지 않은 동기화 전략입니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    // Get current Clerk profile data
    const clerkData = {
      email: user.emailAddresses[0]?.emailAddress || '',
      username: user.username || undefined,
      displayName: user.fullName || undefined,
      profileImage: user.imageUrl || undefined,
    };

    // Perform sync with specified strategy
    const syncedUser = await userOperations.syncProfileWithClerk(
      user.id, 
      clerkData, 
      { strategy }
    );

    return NextResponse.json({
      data: syncedUser,
      message: `프로필이 ${strategy} 전략으로 동기화되었습니다`,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Force Sync Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '강제 동기화에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

function generateSyncRecommendations(
  syncStatus: any,
  clerkData: any,
  databaseUser: any
): string[] {
  const recommendations: string[] = [];

  if (syncStatus.isNewUser) {
    recommendations.push('새 사용자입니다. 자동으로 계정이 생성됩니다.');
    return recommendations;
  }

  if (!syncStatus.needsSync) {
    recommendations.push('프로필이 동기화되어 있습니다.');
    return recommendations;
  }

  // Check specific fields
  if (syncStatus.differences.email) {
    recommendations.push('이메일 주소가 다릅니다. Clerk 이메일로 업데이트하는 것을 권장합니다.');
  }

  if (syncStatus.differences.username) {
    recommendations.push('사용자명이 다릅니다. 최신 정보로 동기화를 권장합니다.');
  }

  if (syncStatus.differences.displayName) {
    recommendations.push('표시명이 다릅니다. 최신 정보로 동기화를 권장합니다.');
  }

  if (syncStatus.differences.profileImage) {
    recommendations.push('프로필 이미지가 설정되지 않았습니다. Clerk 이미지를 가져오거나 새 이미지를 업로드하세요.');
  }

  if (!databaseUser?.bio) {
    recommendations.push('프로필 소개를 작성해보세요.');
  }

  return recommendations;
}