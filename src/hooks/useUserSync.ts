'use client';

import { useUser } from '@clerk/nextjs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState, useRef, useMemo } from 'react';

interface UserSyncData {
  id: string;
  email: string;
  username?: string;
  displayName?: string;
  profileImage?: string;
}

interface DatabaseUser {
  id: string;
  email: string;
  username?: string;
  displayName?: string;
  profileImage?: string;
  bio?: string;
  role: 'admin' | 'moderator' | 'user';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Hook for automatically syncing Clerk user data with database
 * Handles user creation on first login and keeps data in sync
 */
export function useUserSync() {
  const { user, isSignedIn, isLoaded } = useUser();
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  
  // Rate limiting and debouncing
  const lastSyncTimeRef = useRef<number>(0);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const syncInProgressRef = useRef<boolean>(false); // Guard against concurrent syncs
  const MIN_SYNC_INTERVAL = 30000; // 30 seconds minimum between syncs
  const DEBOUNCE_DELAY = 1000; // 1 second debounce

  // Helper function to check if sync should be performed
  const shouldSync = useCallback(() => {
    const now = Date.now();
    const timeSinceLastSync = now - lastSyncTimeRef.current;
    return timeSinceLastSync >= MIN_SYNC_INTERVAL;
  }, [MIN_SYNC_INTERVAL]);

  // Memoize user data to prevent unnecessary re-renders
  const userData = useMemo((): UserSyncData | null => {
    if (!user) return null;
    return {
      id: user.id,
      email: user.emailAddresses[0]?.emailAddress || '',
      username: user.username || undefined,
      displayName: user.fullName || undefined,
      profileImage: user.imageUrl || undefined,
    };
  }, [user]);

  // Sync user data to database
  const syncMutation = useMutation({
    mutationFn: async (userData: UserSyncData) => {
      // Only log in development mode
      const isDev = process.env.NODE_ENV === 'development';
      
      // Record sync time
      lastSyncTimeRef.current = Date.now();
      
      const response = await fetch('/api/users/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.details || '사용자 동기화에 실패했습니다');
      }

      const result = await response.json();
      return result;
    },
    onSuccess: (data) => {
      // Clear sync guard
      syncInProgressRef.current = false;
      
      // Update the user profile cache without triggering cascading invalidations
      queryClient.setQueryData(['user', 'profile', user?.id], data.data);
      
      // Use more targeted invalidation to prevent cascading effects
      queryClient.invalidateQueries({ 
        queryKey: ['user', 'profile', user?.id], 
        exact: true 
      });
      
      setSyncError(null);
    },
    onError: (error: Error) => {
      // Clear sync guard on error
      syncInProgressRef.current = false;
      if (process.env.NODE_ENV === 'development') {
        console.error('User sync failed:', error);
      }
      setSyncError(error.message);
    },
    onSettled: () => {
      setIsSyncing(false);
      syncInProgressRef.current = false;
    },
  });

  // Get user profile from database
  const { data: databaseUser, isLoading: isLoadingProfile } = useQuery<DatabaseUser>({
    queryKey: ['user', 'profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const response = await fetch('/api/users/profile');
      if (!response.ok) {
        if (response.status === 401) {
          return null; // User not authenticated
        }
        throw new Error('프로필을 불러오는데 실패했습니다');
      }
      
      const result = await response.json();
      return result.data;
    },
    enabled: !!user?.id && isSignedIn,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry if user is not found (they need to be synced first)
      if (error?.response?.status === 404) return false;
      return failureCount < 2;
    },
  });

  // Stabilized debounced sync function with minimal dependencies
  const debouncedSync = useCallback((userData: UserSyncData) => {
    // Clear existing timeout
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    // Set new timeout
    syncTimeoutRef.current = setTimeout(() => {
      // Check rate limiting
      const now = Date.now();
      const timeSinceLastSync = now - lastSyncTimeRef.current;
      if (timeSinceLastSync < MIN_SYNC_INTERVAL) {
        const isDev = process.env.NODE_ENV === 'development';
        if (isDev) {
        }
        return;
      }

      // Check if sync is still needed (avoid checking reactive states)
      if (syncMutation.isPending || syncInProgressRef.current) {
        return;
      }

      // Set sync guard to prevent concurrent syncs
      syncInProgressRef.current = true;
      
      // Start sync process
      setIsSyncing(true);
      setSyncError(null);
      syncMutation.mutate(userData);
    }, DEBOUNCE_DELAY);
  }, [syncMutation, MIN_SYNC_INTERVAL, DEBOUNCE_DELAY]);

  // Auto-sync user when they sign in - with stabilized dependencies
  useEffect(() => {
    // Early returns without cleanup for performance
    if (!isLoaded || !isSignedIn || !user || !userData) {
      return undefined;
    }
    
    // If user exists in database, no need to sync
    if (databaseUser && !isLoadingProfile) {
      return undefined;
    }
    
    // If we're already syncing, don't start another sync
    if (isSyncing || syncMutation.isPending || syncInProgressRef.current) {
      return undefined;
    }

    // Use debounced sync
    debouncedSync(userData);
    
    // Cleanup function
    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isLoaded, 
    isSignedIn, 
    user?.id, // Only depend on user ID, not the entire user object
    user?.primaryEmailAddress?.emailAddress,
    user?.username,
    user?.fullName,
    user?.imageUrl,
    userData, // Memoized userData
    databaseUser?.id, // Only depend on database user ID
    isLoadingProfile, 
    isSyncing, 
    syncMutation.isPending,
    debouncedSync
  ]);

  // Manual sync function - stabilized to prevent infinite loops
  const manualSync = useCallback(async () => {
    if (!user?.id || !userData || isSyncing || syncMutation.isPending || syncInProgressRef.current) return undefined;

    // Set sync guard
    syncInProgressRef.current = true;

    // For manual sync, allow bypassing rate limit if forced
    setIsSyncing(true);
    setSyncError(null);
    syncMutation.mutate(userData);
    
    return Promise.resolve();
  }, [user?.id, userData, isSyncing, syncMutation]);

  // Check if user needs sync (exists in Clerk but not in database)
  const needsSync = isSignedIn && !!user?.id && !databaseUser?.id && !isLoadingProfile;

  return {
    // User data
    clerkUser: user,
    databaseUser,
    
    // Sync state
    isSyncing: isSyncing || syncMutation.isPending,
    isLoading: !isLoaded || isLoadingProfile,
    needsSync,
    syncError,
    
    // Actions
    manualSync,
    
    // Combined user data (database takes precedence)
    userData: databaseUser || (userData ? {
      ...userData,
      role: 'user' as const,
      isActive: true,
    } : null),
  };
}

/**
 * Hook for checking if user is properly synced
 * Can be used in components that require database user data
 */
export function useUserSyncStatus() {
  const { needsSync, isSyncing, syncError, databaseUser } = useUserSync();
  
  return {
    isSynced: !!databaseUser,
    needsSync,
    isSyncing,
    syncError,
    isReady: !!databaseUser && !isSyncing,
  };
}