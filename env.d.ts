/// <reference types="@cloudflare/workers-types" />

/**
 * Cloudflare Environment Bindings
 * This interface defines the types for Cloudflare bindings available in the runtime
 */
interface CloudflareEnv {
  // D1 Database binding
  DB: D1Database;
  
  // Environment variables
  NODE_ENV: string;
}

// Extend the global namespace for Next.js edge runtime
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'development' | 'production' | 'preview';
    }
  }
}