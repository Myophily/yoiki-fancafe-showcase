import { NextRequest, NextResponse } from 'next/server';
import { PaginatedResponse, Course } from '@/types';
import { getDb } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get database instance
    const db = await getDb();

    // Query course posts from database
    const courseData = await db
      .select()
      .from(posts)
      .where(eq(posts.type, 'course'))
      .limit(limit)
      .offset(offset);

    // Convert database posts to Course format
    const courses: Course[] = courseData.map(post => ({
      id: post.id,
      title: post.title,
      description: post.excerpt || post.content?.substring(0, 200) || '',
      thumbnail: '/placeholder.svg', // Default thumbnail
      duration: '45분', // Default duration - this should be stored in database
      level: 'beginner' as const, // Default level - this should be stored in database
      instructor: 'Instructor', // Default instructor - this should be stored in database
      tags: post.tags ? JSON.parse(post.tags) : [],
      enrollmentCount: 0, // Default - this should be tracked in database
      rating: 4.5, // Default rating - this should be calculated from reviews
      createdAt: new Date(post.createdAt || Date.now()),
    }));

    const response: PaginatedResponse<Course> = {
      data: courses,
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: courses.length,
        totalPages: Math.ceil(courses.length / limit),
        hasNext: offset + limit < courses.length,
        hasPrev: offset > 0
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Courses API Error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to fetch courses',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}