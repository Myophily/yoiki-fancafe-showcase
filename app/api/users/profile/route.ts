import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { userOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateProfileSchema = z.object({
  displayName: z.string().min(1, '표시명을 입력해주세요').max(100, '표시명은 100자 이하이어야 합니다').optional(),
  bio: z.string().max(500, '소개는 500자 이하이어야 합니다').optional(),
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

    const userProfile = await userOperations.getUserProfile(user.id);
    
    if (!userProfile) {
      // If user doesn't exist in our database, sync them from Clerk
      const syncedUser = await userOperations.syncUser({
        id: user.id,
        email: user.emailAddresses[0]?.emailAddress || '',
        username: user.username || undefined,
        displayName: user.fullName || undefined,
        profileImage: user.imageUrl || undefined,
      });
      
      return NextResponse.json({
        data: syncedUser,
        success: true,
        timestamp: new Date()
      });
    }

    const userStats = await userOperations.getUserStats(user.id);

    return NextResponse.json({
      data: {
        ...userProfile,
        stats: userStats
      },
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
    const validatedData = updateProfileSchema.parse(body);

    const updatedUser = await userOperations.updateUserProfile(user.id, validatedData);

    if (!updatedUser) {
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

    // Sync the database changes to Clerk (bidirectional sync)
    if (validatedData.displayName) {
      try {
        await userOperations.syncProfileToClerk(user.id, {
          displayName: validatedData.displayName,
        });
      } catch (syncError) {
        console.warn('Failed to sync profile changes to Clerk:', syncError);
        // Don't fail the request if Clerk sync fails
      }
    }

    return NextResponse.json({
      data: updatedUser,
      message: '프로필이 업데이트되었습니다',
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('User Profile PUT Error:', error);
    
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
        message: '프로필 업데이트에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}