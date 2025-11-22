import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { userOperations } from '@/lib/db/operations';
import { mapDatabaseRole, canAssignRole } from '@/lib/auth';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const updateRoleSchema = z.object({
  userId: z.string().min(1, '사용자 ID가 필요합니다'),
  role: z.enum(['admin', 'moderator', 'user'], {
    errorMap: () => ({ message: '유효하지 않은 역할입니다' }),
  }),
});

// Get user role from database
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
    const targetUserId = searchParams.get('userId');
    
    // If no userId provided, return current user's role
    const userId = targetUserId || user.id;
    
    const databaseRole = await userOperations.getUserRole(userId);
    const userRole = mapDatabaseRole(databaseRole);

    return NextResponse.json({
      data: {
        userId,
        role: userRole,
        databaseRole,
      },
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Get User Role Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '역할 정보를 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

// Update user role (admin only)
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

    // Check if current user has admin privileges
    const currentUserRole = await userOperations.getUserRole(user.id);
    const currentUserMappedRole = mapDatabaseRole(currentUserRole);
    
    if (currentUserRole !== 'admin' && currentUserRole !== 'moderator') {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '권한이 없습니다. 관리자만 역할을 변경할 수 있습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = updateRoleSchema.parse(body);

    // Check if current user can assign this role
    const targetRole = mapDatabaseRole(validatedData.role);
    if (!canAssignRole(currentUserMappedRole, targetRole)) {
      return NextResponse.json(
        { 
          error: 'Forbidden', 
          message: '이 역할을 부여할 권한이 없습니다',
          statusCode: 403,
          timestamp: new Date()
        },
        { status: 403 }
      );
    }

    // Prevent users from changing their own role
    if (validatedData.userId === user.id) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '자신의 역할은 변경할 수 없습니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    const updatedUser = await userOperations.updateUserRole(
      validatedData.userId,
      validatedData.role,
      user.id
    );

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

    return NextResponse.json({
      data: {
        userId: updatedUser.id,
        role: mapDatabaseRole(updatedUser.role),
        databaseRole: updatedUser.role,
        updatedAt: updatedUser.updatedAt,
      },
      message: `사용자 역할이 ${updatedUser.role}(으)로 변경되었습니다`,
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Update User Role Error:', error);
    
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
        message: error instanceof Error ? error.message : '역할 변경에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}