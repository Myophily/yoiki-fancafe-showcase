// Use nodejs runtime in development for better-sqlite3 compatibility
// Use edge runtime in production for Cloudflare Pages
export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { sql } from 'drizzle-orm';

/**
 * Test database connectivity endpoint
 * GET /api/test-db
 * 
 * This endpoint helps verify that the database connection is working
 * in both development and production environments.
 */
export async function GET(request: NextRequest) {
  try {
    // Step 1: Test environment detection
    const envInfo = {
      NODE_ENV: process.env.NODE_ENV || 'unknown',
      NEXT_RUNTIME: process.env.NEXT_RUNTIME || 'unknown',
      hasProcess: typeof process !== 'undefined',
      isEdgeRuntime: typeof process === 'undefined' || process.env.NEXT_RUNTIME === 'edge'
    };

    // Step 2: Test Cloudflare context directly (bypass getDb)
    const { getRequestContext } = await import('@cloudflare/next-on-pages');
    const { env } = getRequestContext();

    if (!env.DB) {
      throw new Error('D1 database binding (env.DB) not found');
    }

    // Step 3: Test basic D1 operation
    const testResult = await env.DB.prepare('SELECT 1 as test').first();

    // Step 4: Test table existence
    const tablesResult = await env.DB.prepare(`
      SELECT name FROM sqlite_master
      WHERE type='table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name
    `).all();

    const tableNames = tablesResult.results?.map((t: any) => t.name) || [];

    // Step 5: Test our getDb function
    let getDbResult = null;
    try {
      const db = await getDb();
      getDbResult = 'success';
    } catch (getDbError) {
      console.error('getDb() failed:', getDbError);
      getDbResult = getDbError instanceof Error ? getDbError.message : 'unknown error';
    }
    return NextResponse.json({
      success: true,
      message: 'Database health check completed',
      environment: envInfo,
      cloudflare: {
        contextAvailable: !!env,
        d1Available: !!env.DB
      },
      database: {
        directD1Test: testResult,
        tablesCount: tableNames.length,
        tables: tableNames,
        getDbFunction: getDbResult
      },
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Error details:', error);
    console.error('Error stack:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: 'Database health check failed',
      details: error.message,
      environment: {
        NODE_ENV: process.env.NODE_ENV || 'unknown',
        NEXT_RUNTIME: process.env.NEXT_RUNTIME || 'unknown',
        hasProcess: typeof process !== 'undefined',
        isEdgeRuntime: typeof process === 'undefined' || process.env.NEXT_RUNTIME === 'edge'
      },
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}