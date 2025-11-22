import { NextRequest, NextResponse } from 'next/server';

// Use edge runtime for Cloudflare Pages compatibility
export const runtime = 'edge';

// Handle GET requests to /api
export async function GET() {
  return NextResponse.json(
    { 
      message: 'Yoiki API is running',
      status: 'healthy',
      timestamp: new Date().toISOString()
    },
    { status: 200 }
  );
}

// Handle POST requests to /api (for any misconfigured requests)
export async function POST(request: NextRequest) {
  try {
    // Log the request for debugging
    const url = new URL(request.url);
    const userAgent = request.headers.get('user-agent') || '';
    
    // Check if this might be a Clerk-related request
    const isClerkRequest = userAgent.includes('Clerk') ||
                          request.headers.get('authorization')?.includes('Bearer') ||
                          url.searchParams.has('__clerk');

    // Always return success to avoid 405 errors
    const response = NextResponse.json(
      { 
        message: 'API endpoint received request',
        status: 'success',
        timestamp: new Date().toISOString()
      },
      { status: 200 }
    );

    // Add CORS headers for any cross-origin requests
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    return response;
  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { 
        message: 'Internal server error',
        status: 'error'
      },
      { status: 500 }
    );
  }
}

// Handle OPTIONS requests for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}