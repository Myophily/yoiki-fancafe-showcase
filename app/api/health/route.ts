import { NextRequest, NextResponse } from 'next/server';

// Simple health check route for Cloudflare Pages
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: 'ok',
    message: 'API functions are working',
    timestamp: new Date().toISOString(),
    url: request.url
  });
}