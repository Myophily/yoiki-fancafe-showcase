import { NextRequest, NextResponse } from 'next/server';
import { postOperations } from '@/lib/db/operations';
import { ApiResponse } from '@/types';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

interface RouteParams {
  params: {
    id: string;
  };
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    
    // Increment view count in database
    const updatedPost = await postOperations.incrementViewCount(id);

    if (!updatedPost) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Post not found',
          statusCode: 404,
          timestamp: new Date()
        },
        { status: 404 }
      );
    }

    const response: ApiResponse<{ viewCount: number }> = {
      data: { viewCount: updatedPost.viewCount },
      message: 'View count incremented successfully',
      success: true,
      timestamp: new Date()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('View increment API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to increment view count',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}