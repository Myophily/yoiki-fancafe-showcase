'use client';

import { useAuth } from './useAuth';
import { useUserSession } from '@/contexts/UserSessionContext';
import { useUserSync } from './useUserSync';
import { useProfileSync } from './useProfileSync';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

/**
 * Comprehensive authentication and session management hook
 * Combines Clerk authentication, database sync, and session management
 */
export function useAuthSession() {
  const auth = useAuth();
  const { session, refreshSession, clearSession, forceSync } = useUserSession();
  const { manualSync } = useUserSync();
  const { updateProfile } = useProfileSync();
  const queryClient = useQueryClient();

  // Sign out with session cleanup
  const signOut = useCallback(async () => {
    try {
      // Clear session data first
      clearSession();
      
      // Clear all cached data
      queryClient.clear();
      
      // Sign out from Clerk
      if (auth.user) {
        // Note: This would need to be implemented with Clerk's signOut method
        // window.location.href = '/sign-in';
      }
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  }, [clearSession, queryClient, auth.user]);

  // Update user role (admin only)
  const updateUserRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const response = await fetch('/api/users/role', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, role }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '역할 변경에 실패했습니다');
      }

      return response.json();
    },
    onSuccess: () => {
      // Refresh session to update role
      refreshSession();
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  // Get sync status
  const getSyncStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/users/sync-status');
      if (!response.ok) {
        throw new Error('동기화 상태 확인에 실패했습니다');
      }
      return response.json();
    } catch (error) {
      console.error('Failed to get sync status:', error);
      throw error;
    }
  }, []);

  // Combined profile update with session refresh
  const updateUserProfile = useCallback(async (profileData: {
    username?: string;
    displayName?: string;
    bio?: string;
    profileImage?: string;
  }) => {
    try {
      await updateProfile(profileData);
      await refreshSession();
      return true;
    } catch (error) {
      console.error('Profile update failed:', error);
      return false;
    }
  }, [updateProfile, refreshSession]);

  // Session validation with auto-refresh
  const validateSession = useCallback(async () => {
    if (!session.isAuthenticated) {
      return false;
    }

    // Check if session is still valid
    try {
      const lastSeenTime = session.lastSeen instanceof Date ? session.lastSeen.getTime() : Date.now();
      const sessionAge = Date.now() - lastSeenTime;
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours

      if (sessionAge > maxAge) {
        clearSession();
        return false;
      }

      // Auto-refresh if session is getting old
      const refreshThreshold = 2 * 60 * 60 * 1000; // 2 hours
      if (sessionAge > refreshThreshold) {
        await refreshSession();
      }
    } catch (error) {
      console.warn('Session validation error:', error);
      clearSession();
      return false;
    }

    return true;
  }, [session.isAuthenticated, session.lastSeen, clearSession, refreshSession]);

  return {
    // Authentication state (from useAuth)
    ...auth,
    
    // Session state
    session,
    
    // Session management
    refreshSession,
    clearSession,
    validateSession,
    
    // Actions
    signOut,
    forceSync,
    updateUserProfile,
    updateUserRole: updateUserRole.mutate,
    
    // Sync utilities
    manualSync,
    getSyncStatus,
    
    // Combined state
    isReady: session.isAuthenticated && !session.isLoading && !session.isSyncing,
    hasValidSession: session.isAuthenticated && !session.needsSync,
    
    // Error states
    hasErrors: !!auth.syncError || !!session.syncError,
    errors: {
      sync: auth.syncError,
      session: session.syncError,
    },
    
    // Loading states
    isInitializing: !auth.isLoaded || session.isLoading,
    isSyncing: session.isSyncing,
    
    // Mutation states
    isUpdatingRole: updateUserRole.isPending,
    roleUpdateError: updateUserRole.error?.message,
  };
}

/**
 * Hook for checking authentication requirements
 * Useful for route guards and conditional rendering
 */
export function useAuthGuard(options: {
  requireAuth?: boolean;
  requireRole?: 'general' | 'moderator' | 'admin';
  requireSync?: boolean;
} = {}) {
  const { 
    isSignedIn, 
    userRole, 
    hasRole, 
    session,
    isReady,
    hasValidSession 
  } = useAuthSession();

  const {
    requireAuth = true,
    requireRole,
    requireSync = false,
  } = options;

  // Check authentication
  if (requireAuth && !isSignedIn) {
    return {
      canAccess: false,
      reason: 'authentication_required',
      message: '로그인이 필요합니다',
      redirect: '/sign-in',
    };
  }

  // Check role permissions
  if (requireRole && !hasRole(requireRole)) {
    return {
      canAccess: false,
      reason: 'insufficient_permissions',
      message: '권한이 부족합니다',
      redirect: '/',
    };
  }

  // Check sync status
  if (requireSync && !hasValidSession) {
    return {
      canAccess: false,
      reason: 'sync_required',
      message: '계정 동기화가 필요합니다',
      redirect: null, // Don't redirect, just show loading/sync UI
    };
  }

  // Check if still initializing
  if (!isReady) {
    return {
      canAccess: false,
      reason: 'initializing',
      message: '로딩 중...',
      redirect: null,
    };
  }

  return {
    canAccess: true,
    reason: null,
    message: null,
    redirect: null,
  };
}

/**
 * Hook for role-based UI rendering
 */
export function useRoleAccess() {
  const { userRole, hasRole, isAdmin, isModerator } = useAuthSession();

  return {
    userRole,
    isAdmin,
    isModerator,
    isGeneral: userRole === 'general',
    
    // Helper functions
    hasRole,
    canAccessAdmin: hasRole('admin'),
    canAccessModerator: hasRole('moderator'),
    canManageUsers: hasRole('moderator'),
    canManageContent: hasRole('moderator'),
    canAssignRoles: isAdmin,
  };
}