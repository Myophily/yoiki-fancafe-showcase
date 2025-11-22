import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { affiliateInquiryOperations, adminOperations } from '@/lib/db/operations';
import { NotificationService } from '@/lib/notifications/service';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

// Validation schema for creating affiliate inquiry
const createAffiliateInquirySchema = z.object({
  closetItemDetailId: z.string().min(1, 'Closet item detail ID is required'),
  itemName: z.string().min(1, 'Item name is required').max(200),
  message: z.string().min(10, 'Message must be at least 10 characters').max(1000),
});

// GET - Fetch affiliate inquiries (admin only)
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as 'pending' | 'in_progress' | 'responded' | 'closed' | null;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const inquiries = await affiliateInquiryOperations.getAffiliateInquiries({
      status: status || undefined,
      limit,
      offset,
    });

    return NextResponse.json({
      success: true,
      data: inquiries,
      pagination: {
        limit,
        offset,
        total: inquiries.length,
      },
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Affiliate Inquiries GET Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '제휴 문의를 불러오는데 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

// POST - Create new affiliate inquiry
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
    const validatedData = createAffiliateInquirySchema.parse(body);

    // Ensure user exists in database (sync from Clerk)
    try {
      const userRecord = await fetch(`${request.nextUrl.origin}/api/users/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!userRecord.ok) {
        console.warn('User sync failed, continuing with inquiry creation');
      }
    } catch (syncError) {
      console.warn('User sync error:', syncError);
      // Continue anyway - the database operation might still work
    }

    // Check if user already has a pending inquiry for this item
    const hasPending = await affiliateInquiryOperations.hasPendingInquiry(
      user.id, 
      validatedData.closetItemDetailId
    );

    if (hasPending) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '이미 해당 아이템에 대한 문의가 진행 중입니다',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    // Create the affiliate inquiry
    const newInquiry = await affiliateInquiryOperations.createAffiliateInquiry({
      closetItemDetailId: validatedData.closetItemDetailId,
      userId: user.id,
      itemName: validatedData.itemName,
      message: validatedData.message,
      status: 'pending',
    });

    // Send notification to admins about new affiliate inquiry
    try {
      const userDisplayName = user.firstName || user.username || user.emailAddresses[0].emailAddress || '사용자';
      await NotificationService.sendNewAffiliateInquiryNotification(
        newInquiry.id,
        validatedData.itemName,
        userDisplayName
      );
    } catch (notificationError) {
      console.error('Failed to send affiliate inquiry notification:', notificationError);
      // Don't fail the inquiry creation if notification fails
    }

    return NextResponse.json({
      success: true,
      data: newInquiry,
      message: '제휴 문의가 성공적으로 제출되었습니다',
      timestamp: new Date(),
    }, { status: 201 });
  } catch (error) {
    console.error('Affiliate Inquiry POST Error:', error);
    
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
        message: '제휴 문의 제출에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}