import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { postOperations, searchOperations } from '@/lib/db/operations';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createPostSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요').max(200, '제목은 200자 이하로 작성해주세요'),
  content: z.string().min(1, '내용을 입력해주세요'),
  excerpt: z.string().max(300, '요약은 300자 이하로 작성해주세요').optional(),
  type: z.enum(['post', 'course']).default('post'),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
  isPinned: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const type = searchParams.get('type') as 'post' | 'course' | null;
    const status = searchParams.get('status') as 'draft' | 'published' | 'archived' | null;
    const authorId = searchParams.get('authorId') || undefined;
    const search = searchParams.get('search') || undefined;
    const popular = searchParams.get('popular') === 'true';

    let posts;

    if (search) {
      posts = await searchOperations.searchPosts(search, {
        category: type || undefined,
        authorId,
        limit,
        offset
      });
    } else {
      posts = await postOperations.getPosts({
        type: type || undefined,
        status: status || 'published',
        authorId,
        popular,
        limit,
        offset
      });
    }
    return NextResponse.json({
      data: posts,
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: posts.length,
        totalPages: Math.ceil(posts.length / limit),
        hasNext: posts.length === limit,
        hasPrev: offset > 0
      }
    });
  } catch (error) {
    console.error('Posts API Error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    return NextResponse.json(
      { 
        error: 'Internal Server Error', 
        message: '게시물을 불러오는데 실패했습니다',
        details: error instanceof Error ? error.message : 'Unknown error',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}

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
    const validatedData = createPostSchema.parse(body);

    const postData = {
      title: validatedData.title,
      content: validatedData.content,
      excerpt: validatedData.excerpt,
      type: validatedData.type,
      status: validatedData.status,
      isPinned: validatedData.isPinned,
      authorId: user.id,
      tags: validatedData.tags ? JSON.stringify(validatedData.tags) : null,
    };

    const newPost = await postOperations.createPost(postData);

    return NextResponse.json(
      {
        data: newPost,
        message: '게시물이 작성되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Posts POST Error:', error);
    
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
        message: '게시물 작성에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}