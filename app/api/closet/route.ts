import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { closetOperations, searchOperations } from '@/lib/db/operations';
import { NotificationService } from '@/lib/notifications/service';
import { getDb } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

const createClosetItemSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요').max(200, '제목은 200자 이하로 작성해주세요'),
  description: z.string().max(1000, '설명은 1000자 이하로 작성해주세요').optional(),
  images: z.array(z.string()).min(1, '최소 1개의 이미지가 필요합니다').refine((images) => {
    // Check total size of all images (rough estimate based on base64 length)
    const totalSize = images.reduce((acc, img) => acc + img.length, 0);
    return totalSize < 4000000; // ~3MB limit for base64 data
  }, '이미지 크기가 너무 큽니다. 더 작은 이미지를 사용해주세요.'),
  season: z.enum(['spring', 'summer', 'fall', 'winter', 'all']).default('all'),
  tags: z.array(z.string()).optional(),
  isPublic: z.boolean().default(true),
  sourcePlatform: z.string().optional(),
  sourceDate: z.string().optional(),
  sourceLink: z.string().url('올바른 URL을 입력해주세요').optional().or(z.literal('')),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const season = searchParams.get('season') || undefined;
    const isPublic = searchParams.get('isPublic') !== 'false';
    const search = searchParams.get('search') || undefined;

    let items;

    if (search) {
      items = await searchOperations.searchClosetItems(search, {
        season,
        limit,
        offset
      });
    } else {
      items = await closetOperations.getClosetItems({
        season,
        isPublic,
        limit,
        offset
      });
    }
    return NextResponse.json({
      data: items,
      pagination: {
        page: Math.floor(offset / limit) + 1,
        limit,
        total: items.length,
        totalPages: Math.ceil(items.length / limit),
        hasNext: items.length === limit,
        hasPrev: offset > 0
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: '옷장 아이템을 불러오는데 실패했습니다',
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
    const validatedData = createClosetItemSchema.parse(body);

    const itemData = {
      title: validatedData.title,
      description: validatedData.description,
      season: validatedData.season,
      isPublic: validatedData.isPublic,
      images: JSON.stringify(validatedData.images),
      tags: validatedData.tags ? JSON.stringify(validatedData.tags) : null,
      sourcePlatform: (validatedData.sourcePlatform && validatedData.sourcePlatform !== 'none') ? validatedData.sourcePlatform : null,
      sourceDate: validatedData.sourceDate || null,
      sourceLink: (validatedData.sourceLink && validatedData.sourceLink !== '') ? validatedData.sourceLink : null,
    };

    const newItem = await closetOperations.createClosetItem(itemData);

    // Send new wardrobe item notification to all users (only if item is public)
    if (validatedData.isPublic) {
      try {
        // Get all active users to send notifications to
        const db = await getDb();
        const allUsers = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.isActive, true));
        
        const userIds = allUsers.map(u => u.id).filter(id => id !== user.id); // Exclude the creator
        
        if (userIds.length > 0) {
          await NotificationService.sendWardrobeNewNotification(
            newItem.id,
            validatedData.title,
            userIds
          );
        }
      } catch (notificationError) {
        // Don't fail the item creation if notification fails
      }
    }

    return NextResponse.json(
      {
        data: newItem,
        message: '옷장 아이템이 추가되었습니다',
        success: true,
        timestamp: new Date()
      },
      { status: 201 }
    );
  } catch (error) {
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
        message: '옷장 아이템 추가에 실패했습니다',
        statusCode: 500,
        timestamp: new Date()
      },
      { status: 500 }
    );
  }
}