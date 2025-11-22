#!/usr/bin/env tsx

/**
 * Migration Fix Script
 * This script fixes the migration state by marking existing migrations as applied
 * when the database already exists but migration tracking is missing
 */

import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as fs from "fs";
import * as path from "path";

async function fixMigrationState() {
  console.log("🔧 Fixing migration state...");

  try {
    // Connect to the local database
    const dbPath = path.resolve(".wrangler/state/v3/d1/yoiki-db.sqlite");
    
    if (!fs.existsSync(dbPath)) {
      console.error("❌ Database file not found:", dbPath);
      process.exit(1);
    }

    const sqlite = new Database(dbPath);
    
    // Read migration journal to get list of applied migrations
    const journalPath = path.resolve("drizzle/migrations/meta/_journal.json");
    const journal = JSON.parse(fs.readFileSync(journalPath, "utf8"));
    
    console.log(`📚 Found ${journal.entries.length} migrations in journal`);
    
    // Get current migration state
    const existingMigrations = sqlite.prepare(
      "SELECT hash, created_at FROM __drizzle_migrations__"
    ).all();
    
    console.log(`🗃️ Found ${existingMigrations.length} migrations in tracking table`);
    
    // Check if we need to mark migrations as applied
    if (existingMigrations.length === 0) {
      console.log("🔄 Marking existing migrations as applied...");
      
      // Mark all migrations except the latest optimization migration as applied
      const migrationsToMark = journal.entries.slice(0, -1); // Skip the latest migration
      
      for (const migration of migrationsToMark) {
        const hash = migration.tag;
        const createdAt = migration.when;
        
        sqlite.prepare(`
          INSERT INTO __drizzle_migrations__ (hash, created_at) 
          VALUES (?, ?)
        `).run(hash, createdAt);
        
        console.log(`✅ Marked migration as applied: ${hash}`);
      }
      
      console.log(`🎉 Marked ${migrationsToMark.length} migrations as applied`);
      console.log("💡 The latest migration can now be applied safely with npm run db:migrate:local");
    } else {
      console.log("✅ Migration tracking table already has entries");
    }
    
    sqlite.close();
    console.log("✅ Migration state fixed successfully");
    
  } catch (error) {
    console.error("❌ Failed to fix migration state:", error);
    process.exit(1);
  }
}

// Run if called directly
if (process.argv[1].includes('fix-migrations')) {
  fixMigrationState();
}