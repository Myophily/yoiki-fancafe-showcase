import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { affiliateInquiryOperations, adminOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

// Validation schema for updating inquiry status
const updateInquirySchema = z.object({
  status: z.enum(['pending', 'in_progress', 'responded', 'closed']),
  adminResponse: z.string().min(1, 'Admin response is required').max(1000).optional(),
});

// PUT - Update affiliate inquiry status (admin only)
export async function PUT(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: inquiryId } = await params;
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

    // Validate request body
    const body = await request.json();
    const validatedData = updateInquirySchema.parse(body);

    // Check if inquiry exists
    const existingInquiry = await affiliateInquiryOperations.getInquiryById(inquiryId);
    if (!existingInquiry) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '제휴 문의를 찾을 수 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    // Update the inquiry
    const updatedInquiry = await affiliateInquiryOperations.updateInquiryStatus(
      inquiryId,
      validatedData.status,
      user.id,
      validatedData.adminResponse
    );

    return NextResponse.json({
      success: true,
      data: updatedInquiry,
      message: '제휴 문의가 성공적으로 업데이트되었습니다',
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Affiliate Inquiry PUT Error:', error);
    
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
        message: '제휴 문의 업데이트에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

// GET - Get single affiliate inquiry (admin only)
export async function GET(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: inquiryId } = await params;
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

    // Get the inquiry
    const inquiry = await affiliateInquiryOperations.getInquiryById(inquiryId);
    if (!inquiry) {
      return NextResponse.json(
        { 
          error: 'Not Found', 
          message: '제휴 문의를 찾을 수 없습니다',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: inquiry,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Affiliate Inquiry GET Error:', error);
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