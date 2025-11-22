export {};

// Import the UserRole type from the main types file
import type { UserRole } from './index';

declare global {
  interface CustomJwtSessionClaims {
    metadata: {
      role?: UserRole;
    };
  }
}