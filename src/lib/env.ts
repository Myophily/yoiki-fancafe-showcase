import { z } from 'zod';

/**
 * Environment variable validation and type-safe access
 * This ensures all required environment variables are present and valid
 */

// Environment schema for validation
const envSchema = z.object({
  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Application URLs
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:8080'),
  NEXT_PUBLIC_API_URL: z.string().url().default('http://localhost:8080/api'),
  
  // Cloudflare D1 Database (required for production)
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_D1_DATABASE_ID: z.string().optional(),
  CLOUDFLARE_D1_API_TOKEN: z.string().optional(),
  
  // Clerk Authentication
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().optional(),
  CLERK_SECRET_KEY: z.string().optional(),
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: z.string().default('/sign-in'),
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: z.string().default('/sign-up'),
  NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL: z.string().default('/'),
  NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL: z.string().default('/'),
  
  // Cloudflare R2 Storage (optional)
  CLOUDFLARE_R2_ACCESS_KEY_ID: z.string().optional(),
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: z.string().optional(),
  CLOUDFLARE_R2_BUCKET_NAME: z.string().optional(),
  CLOUDFLARE_R2_ENDPOINT: z.string().optional(),
  
  // External Services (optional)
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  NEXT_PUBLIC_ONESIGNAL_APP_ID: z.string().optional(),
  NEXT_PUBLIC_GOOGLE_ADSENSE_ID: z.string().optional(),
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.string().optional(),
  
  // Search (optional)
  NEXT_PUBLIC_ALGOLIA_APP_ID: z.string().optional(),
  NEXT_PUBLIC_ALGOLIA_SEARCH_KEY: z.string().optional(),
  ALGOLIA_ADMIN_KEY: z.string().optional(),
});

// Validate environment variables
function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors
        .filter(err => err.code === 'invalid_type')
        .map(err => err.path.join('.'));
      
      console.error('❌ Environment validation failed:');
      console.error('Missing required environment variables:', missingVars);
      
      // In development, warn but don't crash
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️  Running with incomplete environment configuration');
        console.warn('Some features may not work properly');
        return envSchema.parse({
          ...process.env,
          // Provide defaults for development
        });
      } else {
        // In production, crash if required vars are missing
        throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
      }
    }
    throw error;
  }
}

// Validated environment variables
export const env = validateEnv();

// Type for environment variables
export type Env = z.infer<typeof envSchema>;

// Helper functions for specific environments
export const isDevelopment = () => env.NODE_ENV === 'development';
export const isProduction = () => env.NODE_ENV === 'production';
export const isTest = () => env.NODE_ENV === 'test';

// Database configuration helpers
export const getDatabaseConfig = () => {
  if (isProduction()) {
    // In production, require all D1 configuration
    if (!env.CLOUDFLARE_ACCOUNT_ID || !env.CLOUDFLARE_D1_DATABASE_ID || !env.CLOUDFLARE_D1_API_TOKEN) {
      throw new Error('Cloudflare D1 configuration is required in production');
    }
    
    return {
      type: 'd1' as const,
      accountId: env.CLOUDFLARE_ACCOUNT_ID,
      databaseId: env.CLOUDFLARE_D1_DATABASE_ID,
      token: env.CLOUDFLARE_D1_API_TOKEN,
    };
  } else {
    // In development, use local SQLite
    return {
      type: 'sqlite' as const,
      path: './.wrangler/state/v3/d1/yoiki-db.sqlite',
    };
  }
};

// Authentication configuration
export const getAuthConfig = () => {
  return {
    clerk: {
      publishableKey: env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      secretKey: env.CLERK_SECRET_KEY,
      signInUrl: env.NEXT_PUBLIC_CLERK_SIGN_IN_URL,
      signUpUrl: env.NEXT_PUBLIC_CLERK_SIGN_UP_URL,
      signInFallbackRedirectUrl: env.NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL,
      signUpFallbackRedirectUrl: env.NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL,
    },
  };
};

// Storage configuration
export const getStorageConfig = () => {
  return {
    r2: {
      accessKeyId: env.CLOUDFLARE_R2_ACCESS_KEY_ID,
      secretAccessKey: env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
      bucketName: env.CLOUDFLARE_R2_BUCKET_NAME,
      endpoint: env.CLOUDFLARE_R2_ENDPOINT,
      enabled: !!(env.CLOUDFLARE_R2_ACCESS_KEY_ID && env.CLOUDFLARE_R2_SECRET_ACCESS_KEY),
    },
  };
};

// External services configuration
export const getExternalServicesConfig = () => {
  return {
    sentry: {
      dsn: env.NEXT_PUBLIC_SENTRY_DSN,
      enabled: !!env.NEXT_PUBLIC_SENTRY_DSN,
    },
    resend: {
      apiKey: env.RESEND_API_KEY,
      enabled: !!env.RESEND_API_KEY,
    },
    oneSignal: {
      appId: env.NEXT_PUBLIC_ONESIGNAL_APP_ID,
      enabled: !!env.NEXT_PUBLIC_ONESIGNAL_APP_ID,
    },
    adsense: {
      id: env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID,
      enabled: !!env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID,
    },
    analytics: {
      measurementId: env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
      enabled: !!env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    },
    algolia: {
      appId: env.NEXT_PUBLIC_ALGOLIA_APP_ID,
      searchKey: env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY,
      adminKey: env.ALGOLIA_ADMIN_KEY,
      enabled: !!(env.NEXT_PUBLIC_ALGOLIA_APP_ID && env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY),
    },
  };
};

// Application URLs
export const getAppUrls = () => {
  return {
    app: env.NEXT_PUBLIC_APP_URL,
    api: env.NEXT_PUBLIC_API_URL,
  };
};

// Feature flags based on environment
export const getFeatureFlags = () => {
  return {
    enableR2Storage: getStorageConfig().r2.enabled,
    enableSearch: getExternalServicesConfig().algolia.enabled,
    enablePushNotifications: getExternalServicesConfig().oneSignal.enabled,
    enableAnalytics: getExternalServicesConfig().sentry.enabled,
    enableGoogleAnalytics: getExternalServicesConfig().analytics.enabled,
    enableAds: getExternalServicesConfig().adsense.enabled,
    enableEmail: getExternalServicesConfig().resend.enabled,
    
    // Development-only features
    enableDevTools: isDevelopment(),
    enableDebugMode: isDevelopment(),
    enableMockData: isDevelopment(),
  };
};

// Configuration summary for debugging
export const getConfigSummary = () => {
  const database = getDatabaseConfig();
  const auth = getAuthConfig();
  const storage = getStorageConfig();
  const external = getExternalServicesConfig();
  const features = getFeatureFlags();
  
  return {
    environment: env.NODE_ENV,
    database: {
      type: database.type,
      configured: database.type === 'sqlite' || !!(database as any).accountId,
    },
    auth: {
      clerk: !!auth.clerk.publishableKey,
    },
    storage: {
      r2: storage.r2.enabled,
    },
    external: {
      sentry: external.sentry.enabled,
      resend: external.resend.enabled,
      oneSignal: external.oneSignal.enabled,
      algolia: external.algolia.enabled,
      adsense: external.adsense.enabled,
      analytics: external.analytics.enabled,
    },
    features,
  };
};

// Log configuration on startup (development only)
if (isDevelopment()) {
  // Environment configuration logged on startup
}