import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { siteSettings, users } from '@/lib/db/schema';
import { getDb } from '@/lib/db';

// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

// Helper function to validate YouTube URL and extract video ID
function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

// GET /api/settings - Retrieve all public settings or admin-accessible settings
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    const db = await getDb();

    // If no user, only return public settings
    if (!userId) {
      const settings = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.isPublic, true));
      
      const settingsMap = settings.reduce((acc, setting) => {
        let value: any = setting.value;
        if (setting.type === 'json' && value) {
          try {
            value = JSON.parse(value);
          } catch (e) {
            value = setting.value;
          }
        } else if (setting.type === 'boolean') {
          value = value === 'true';
        } else if (setting.type === 'number') {
          value = Number(value);
        }
        acc[setting.key] = value;
        return acc;
      }, {} as Record<string, any>);
      
      return NextResponse.json({
        success: true,
        data: settingsMap
      });
    }
    
    // Get user info to check if admin/moderator
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    const isAdmin = user?.role === 'admin' || user?.role === 'moderator';
    
    // Get settings based on user role
    const settings = await db
      .select()
      .from(siteSettings)
      .where(isAdmin ? undefined : eq(siteSettings.isPublic, true));
    
    const settingsMap = settings.reduce((acc, setting) => {
      let value: any = setting.value;
      if (setting.type === 'json' && value) {
        try {
          value = JSON.parse(value);
        } catch (e) {
          value = setting.value;
        }
      } else if (setting.type === 'boolean') {
        value = value === 'true';
      } else if (setting.type === 'number') {
        value = Number(value);
      }
      acc[setting.key] = value;
      return acc;
    }, {} as Record<string, any>);
    
    return NextResponse.json({
      success: true,
      data: settingsMap
    });
    
  } catch (error) {
    console.error('Error fetching settings:', error);
    console.error('Full error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// PUT /api/settings - Update settings (admin only)
export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const db = await getDb();
    
    // Check if user is admin/moderator
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      );
    }
    
    const body = await request.json();
    const updates = body.settings;
    
    if (!updates || typeof updates !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid settings data' },
        { status: 400 }
      );
    }
    
    // Special validation for YouTube URL
    if (updates.youtubeUrl) {
      const videoId = getYouTubeVideoId(updates.youtubeUrl);
      if (!videoId) {
        return NextResponse.json(
          { success: false, error: 'Invalid YouTube URL' },
          { status: 400 }
        );
      }
    }
    
    // Process each setting update
    const results = [];
    
    for (const [key, value] of Object.entries(updates)) {
      try {
        // Determine the type and format the value
        let formattedValue: string;
        let type: 'string' | 'number' | 'boolean' | 'json' = 'string';
        
        if (typeof value === 'boolean') {
          type = 'boolean';
          formattedValue = value.toString();
        } else if (typeof value === 'number') {
          type = 'number';
          formattedValue = value.toString();
        } else if (typeof value === 'object' && value !== null) {
          type = 'json';
          formattedValue = JSON.stringify(value);
        } else {
          formattedValue = String(value);
        }
        
        // Check if setting exists
        const [existingSetting] = await db
          .select()
          .from(siteSettings)
          .where(eq(siteSettings.key, key))
          .limit(1);
        
        if (existingSetting) {
          // Update existing setting
          await db
            .update(siteSettings)
            .set({
              value: formattedValue,
              type,
              updatedBy: userId,
              updatedAt: new Date()
            })
            .where(eq(siteSettings.key, key));
        } else {
          // Create new setting
          await db
            .insert(siteSettings)
            .values({
              key,
              value: formattedValue,
              type,
              isPublic: key === 'youtubeUrl', // YouTube URL is public
              updatedBy: userId,
              description: key === 'youtubeUrl' ? 'YouTube video URL for home page' : undefined
            });
        }
        
        results.push({ key, success: true });
      } catch (error) {
        console.error(`Error updating setting ${key}:`, error);
        results.push({ key, success: false, error: String(error) });
      }
    }
    
    return NextResponse.json({
      success: true,
      data: { results }
    });
    
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}