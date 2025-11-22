/**
 * Database Setup Script
 * This script helps initialize and seed the database for development
 *
 * Usage:
 * - npm run db:setup:local - Setup local database
 * - npm run db:setup:remote - Setup remote D1 database
 * - npm run db:seed - Seed database (currently empty)
 */

import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "../src/lib/db/schema";
import { users, posts, closetItems } from "../src/lib/db/schema";

/**
 * Initialize local SQLite database for development
 */
async function initLocalDatabase() {
  console.log("🔧 Initializing local database...");

  try {
    // Ensure directory exists
    const fs = await import("fs");
    const path = await import("path");

    const dbDir = path.resolve(".wrangler/state/v3/d1");
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    const dbPath = path.join(dbDir, "yoiki-db.sqlite");
    const sqlite = new Database(dbPath);
    const db = drizzle(sqlite, { schema });

    console.log(`✅ Local database initialized at: ${dbPath}`);
    return db;
  } catch (error) {
    console.error("❌ Failed to initialize local database:", error);
    throw error;
  }
}

/**
 * Database seeding function (currently empty)
 * Add your production seed data here if needed
 */
async function seedDatabase(db: ReturnType<typeof drizzle>) {
  console.log("🌱 Database seeding...");

  try {
    // No sample data - this function is kept for future production seeding needs
    // Add any required initial data here (e.g., admin user, default settings, etc.)
    
    console.log("✅ Database seeding completed (no data to seed)");
  } catch (error) {
    console.error("❌ Failed to seed database:", error);
    throw error;
  }
}

/**
 * Main setup function
 */
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  try {
    switch (command) {
      case "init-local":
        await initLocalDatabase();
        break;

      case "seed":
        const db = await initLocalDatabase();
        await seedDatabase(db);
        break;

      case "full-setup":
        const fullDb = await initLocalDatabase();
        await seedDatabase(fullDb);
        break;

      default:
        console.log("Available commands:");
        console.log("  init-local  - Initialize local database");
        console.log("  seed        - Seed database (currently empty)");
        console.log("  full-setup  - Initialize and seed database");
        break;
    }
  } catch (error) {
    console.error("❌ Setup failed:", error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
