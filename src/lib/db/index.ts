import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

/**
 * Database client that works in both development and production environments
 * - Development: Uses better-sqlite3 with local SQLite file
 * - Production: Uses Cloudflare D1 via getRequestContext
 */

let localDb: any = null;

/**
 * Initialize local SQLite database for development
 */
async function initLocalDb() {
  if (localDb) return localDb;
  
  try {
    // Dynamically import better-sqlite3 to avoid webpack issues
    const { drizzle: drizzleBetterSqlite3 } = await import('drizzle-orm/better-sqlite3');
    const Database = (await import('better-sqlite3')).default;
    
    const sqlite = new Database('./.wrangler/state/v3/d1/yoiki-db.sqlite');
    localDb = drizzleBetterSqlite3(sqlite, { schema });
    return localDb;
  } catch (error) {
    console.error('Failed to initialize local database:', error);
    throw new Error('Local database initialization failed');
  }
}

/**
 * Get database instance based on the current environment
 * In Edge Runtime (production): Uses Cloudflare D1
 * In development: Uses local SQLite database
 */
export async function getDb() {
  // Force local SQLite only in explicit development mode
  if (process.env.NODE_ENV === 'development' && typeof process !== 'undefined') {
    return await initLocalDb();
  }
  
  // Always try D1 in production, preview, or edge runtime
  try {
    const { getRequestContext } = await import('@cloudflare/next-on-pages');
    const { env } = getRequestContext();
    
    if (!env.DB) {
      throw new Error('D1 database binding not found. Check wrangler.toml configuration and Cloudflare Pages settings.');
    }
    
    return drizzle(env.DB, { schema });
  } catch (error) {
    // Only fallback to local SQLite if we're definitely in development
    if (process.env.NODE_ENV === 'development' && typeof process !== 'undefined') {
      return await initLocalDb();
    }
    
    // In production, don't fallback - throw the error
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`D1 database connection failed: ${message}`);
  }
}

/**
 * Database client singleton for consistent access
 * This function should be used in API routes and server components
 */
export const db = getDb;

/**
 * Type-safe database instance
 */
export type Database = ReturnType<typeof getDb>;

/**
 * Export schema for use in queries
 */
export { reports } from './schema';
export * from './schema';

/**
 * Helper function to check if we're in development mode
 */
export function isDevelopment() {
  return process.env.NODE_ENV === 'development' && typeof process !== 'undefined';
}

/**
 * Helper function to check if we're in Edge Runtime
 */
export function isEdgeRuntime() {
  return typeof process === 'undefined' || process.env.NEXT_RUNTIME === 'edge';
}