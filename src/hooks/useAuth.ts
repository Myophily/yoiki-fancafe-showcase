'use client';

import { useUser } from '@clerk/nextjs';
import { getUserRole, hasRole, isAdmin, isModerator } from '@/lib/auth';
import { useUserSync } from './useUserSync';
import type { UserRole } from '@/types';

/**
 * Client-side authentication and role management hook
 * Now integrates with database user sync for accurate role management
 */
export function useAuth() {
  const { isSignedIn, user, isLoaded } = useUser();
  const { databaseUser, isSyncing, needsSync, syncError, userData } = useUserSync();
  
  // Use database role if available, otherwise fall back to Clerk metadata
  const userRole: UserRole = getUserRole(user, databaseUser?.role);
  
  return {
    // Authentication state
    isSignedIn,
    user,
    isLoaded: isLoaded && !isSyncing,
    
    // Database sync state
    isSyncing,
    needsSync,
    syncError,
    databaseUser,
    
    // Role information (prioritizing database over Clerk)
    userRole,
    isAdmin: isAdmin(userRole),
    isModerator: isModerator(userRole),
    
    // Role checking functions 
    hasRole: (requiredRole: UserRole) => hasRole(userRole, requiredRole),
    
    // User display information (database takes precedence)
    displayName: userData?.displayName || user?.firstName || user?.username || '사용자',
    avatar: userData?.profileImage || user?.imageUrl,
    email: userData?.email || user?.primaryEmailAddress?.emailAddress,
    username: userData?.username || user?.username,
    bio: databaseUser?.bio,
    
    // Combined user data
    userData,
  };
}

/**
 * Component wrapper for role-based rendering
 */
export function useRoleGuard(requiredRole: UserRole) {
  const { hasRole, isLoaded } = useAuth();
  
  return {
    canAccess: hasRole(requiredRole),
    isLoading: !isLoaded,
  };
}