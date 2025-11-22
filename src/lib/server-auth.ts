import { auth } from "@clerk/nextjs/server";
import type { UserRole } from "@/types";
import { getUserRole, hasRole, USER_ROLES } from "./auth";

/**
 * Server-side auth check
 */
export async function requireAuth() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('Authentication required');
  }
  
  return userId;
}

/**
 * Server-side role check
 */
export async function requireRole(requiredRole: UserRole) {
  const { userId, sessionClaims } = await auth();
  
  if (!userId) {
    throw new Error('Authentication required');
  }
  
  const userRole = getUserRole(sessionClaims);
  
  if (!hasRole(userRole, requiredRole)) {
    throw new Error(`Access denied. Required role: ${USER_ROLES[requiredRole]}`);
  }
  
  return { userId, userRole };
}

/**
 * Route protection utility for admin pages
 */
export async function requireAdmin() {
  return requireRole('admin');
}

/**
 * Route protection utility for moderator+ pages
 */
export async function requireModerator() {
  return requireRole('moderator');
}

/**
 * Get current user info server-side
 */
export async function getCurrentUser() {
  const { userId, sessionClaims } = await auth();
  
  if (!userId) {
    return null;
  }
  
  return {
    userId,
    userRole: getUserRole(sessionClaims)
  };
}