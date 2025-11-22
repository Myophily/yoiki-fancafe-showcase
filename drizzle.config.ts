import { defineConfig } from 'drizzle-kit';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Get local D1 database URL for development
 * This function locates the local SQLite database created by Wrangler
 */
function getLocalD1DB() {
  try {
    // Primary database with actual data
    const primaryDbPath = path.resolve('.wrangler', 'state', 'v3', 'd1', 'yoiki-db.sqlite');
    
    // Check if primary database exists and has tables
    if (fs.existsSync(primaryDbPath)) {
      const stat = fs.statSync(primaryDbPath);
      // If the file is larger than 1MB, it likely contains data
      if (stat.size > 1024 * 1024) {
        return primaryDbPath;
      }
    }
    
    // Alternative: Check Wrangler-generated database
    const wranglerPath = path.join(path.resolve('.wrangler'), 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
    if (fs.existsSync(wranglerPath)) {
      const files = fs.readdirSync(wranglerPath);
      const dbFile = files.find(file => file.endsWith('.sqlite'));
      if (dbFile) {
        const dbPath = path.join(wranglerPath, dbFile);
        const stat = fs.statSync(dbPath);
        // Only use if it has substantial data
        if (stat.size > 1024 * 1024) {
          return dbPath;
        }
      }
    }
    
    // Fallback: create/use primary database file for development
    const fallbackPath = path.resolve('.wrangler', 'state', 'v3', 'd1');
    if (!fs.existsSync(fallbackPath)) {
      fs.mkdirSync(fallbackPath, { recursive: true });
    }
    return path.join(fallbackPath, 'yoiki-db.sqlite');
  } catch (error) {
    console.warn('Could not locate local D1 database, using fallback path');
    return './.wrangler/state/v3/d1/yoiki-db.sqlite';
  }
}

/**
 * Drizzle Kit configuration for both local and remote environments
 */
export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle/migrations',
  dialect: 'sqlite',
  
  // Use local SQLite database for development, D1 for production
  ...(process.env.NODE_ENV === 'production' ? {
    driver: 'd1-http',
    dbCredentials: {
      accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
      databaseId: process.env.CLOUDFLARE_D1_DATABASE_ID!,
      token: process.env.CLOUDFLARE_D1_API_TOKEN!,
    },
  } : {
    dbCredentials: {
      url: getLocalD1DB(),
    },
  }),
  
  // Migration settings
  migrations: {
    prefix: 'timestamp',
    table: '__drizzle_migrations__',
    schema: 'public',
  },
  
  // Enable verbose logging in development
  verbose: process.env.NODE_ENV !== 'production',
  strict: true,
});