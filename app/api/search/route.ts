import { NextRequest, NextResponse } from 'next/server';
import { searchOperations } from '@/lib/db/operations';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') as 'posts' | 'closet' | 'users' | 'all' | null;
    const category = searchParams.get('category') || undefined;
    const season = searchParams.get('season') || undefined;
    const authorId = searchParams.get('authorId') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!query || query.trim().length < 2) {
      return NextResponse.json(
        { 
          error: 'Bad Request', 
          message: '검색어는 2자 이상 입력해주세요',
          statusCode: 400,
          timestamp: new Date()
        },
        { status: 400 }
      );
    }

    let results;

    switch (type) {
      case 'posts':
        results = {
          posts: await searchOperations.searchPosts(query, {
            category,
            authorId,
            limit,
            offset
          }),
          closetItems: [],
          users: []
        };
        break;
        
      case 'closet':
        results = {
          posts: [],
          closetItems: await searchOperations.searchClosetItems(query, {
            season,
            limit,
            offset
          }),
          users: []
        };
        break;
        
      case 'users':
        results = {
          posts: [],
          closetItems: [],
          users: await searchOperations.searchAll(query, {
            type: 'users',
            limit,
            offset
          }).then(r => r.users)
        };
        break;
        
      default:
        results = await searchOperations.searchAll(query, {
          type: 'all',
          limit,
          offset
        });
        break;
    }

    const totalResults = results.posts.length + results.closetItems.length + results.users.length;

    return NextResponse.json({
      data: results,
      query: query.trim(),
      type: type || 'all',
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: totalResults,
        totalPages: Math.ceil(totalResults / limit),
        hasNext: totalResults === limit,
        hasPrev: offset > 0
      },
      success: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '검색에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}