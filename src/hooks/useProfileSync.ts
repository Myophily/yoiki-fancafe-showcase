'use client';

import { useUser } from '@clerk/nextjs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState, useRef } from 'react';

interface ProfileSyncData {
  username?: string;
  displayName?: string;
  bio?: string;
  profileImage?: string;
}

interface ClerkProfileUpdate {
  firstName?: string;
  lastName?: string;
  username?: string;
  // Note: Clerk profile image updates require special handling
}

/**
 * Hook for bidirectional profile synchronization between Clerk and database
 * Handles both automatic sync and manual profile updates
 */
export function useProfileSync() {
  const { user, isLoaded } = useUser();
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncInProgressRef = useRef<boolean>(false); // Guard against concurrent operations

  // Update database profile
  const updateDatabaseProfile = useMutation({
    mutationFn: async (profileData: ProfileSyncData) => {
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '프로필 업데이트에 실패했습니다');
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Clear sync guard
      syncInProgressRef.current = false;
      
      // Update cache without triggering cascading invalidations
      queryClient.setQueryData(['user', 'profile', user?.id], data.data);
      
      // Use targeted invalidation
      queryClient.invalidateQueries({ 
        queryKey: ['user', 'profile', user?.id],
        exact: true 
      });
      
      setSyncError(null);
    },
    onError: (error: Error) => {
      // Clear sync guard on error
      syncInProgressRef.current = false;
      console.error('Database profile update failed:', error);
      setSyncError(error.message);
    },
  });

  // Sync database changes to Clerk
  const syncToClerk = useCallback(async (profileData: ProfileSyncData) => {
    if (!user) return false;

    try {
      setIsSyncing(true);
      setSyncError(null);

      const updates: ClerkProfileUpdate = {};

      // Split displayName into firstName/lastName for Clerk
      if (profileData.displayName) {
        const nameParts = profileData.displayName.trim().split(' ');
        updates.firstName = nameParts[0] || '';
        updates.lastName = nameParts.slice(1).join(' ') || '';
      }

      if (profileData.username) {
        updates.username = profileData.username;
      }

      // Update Clerk profile
      if (Object.keys(updates).length > 0) {
        await user.update(updates);
      }

      // Note: Profile image sync to Clerk requires file upload
      // This would need to be handled separately via Clerk's image upload API
      
      return true;
    } catch (error) {
      console.error('Clerk profile sync failed:', error);
      setSyncError(error instanceof Error ? error.message : 'Clerk 프로필 동기화에 실패했습니다');
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, [user]);

  // Sync Clerk changes to database
  const syncToDatabase = useCallback(async () => {
    if (!user) return null;

    const clerkData: ProfileSyncData = {
      username: user.username || undefined,
      displayName: user.fullName || undefined,
      profileImage: user.imageUrl || undefined,
    };

    return updateDatabaseProfile.mutateAsync(clerkData);
  }, [user, updateDatabaseProfile]);

  // Update profile with bidirectional sync
  const updateProfile = useCallback(async (
    profileData: ProfileSyncData,
    options: {
      syncToClerk?: boolean;
      syncToDatabase?: boolean;
    } = { syncToClerk: true, syncToDatabase: true }
  ) => {
    // Prevent concurrent profile updates
    if (syncInProgressRef.current) return false;
    
    syncInProgressRef.current = true;
    setIsSyncing(true);
    setSyncError(null);

    try {
      // Update database first
      if (options.syncToDatabase) {
        await updateDatabaseProfile.mutateAsync(profileData);
      }

      // Then sync to Clerk if requested
      if (options.syncToClerk) {
        await syncToClerk(profileData);
      }

      return true;
    } catch (error) {
      console.error('Profile update failed:', error);
      setSyncError(error instanceof Error ? error.message : '프로필 업데이트에 실패했습니다');
      return false;
    } finally {
      syncInProgressRef.current = false;
      setIsSyncing(false);
    }
  }, [updateDatabaseProfile, syncToClerk]);

  // Use ref to track profile changes without causing re-renders
  const profileChangeRef = useRef<{
    username?: string | null;
    displayName?: string | null;
    profileImage?: string;
    lastSyncTime: number;
  }>({ lastSyncTime: 0 });

  // Stabilized profile sync check
  const checkAndSyncProfile = useCallback(() => {
    if (!isLoaded || !user || isSyncing || updateDatabaseProfile.isPending) return;

    const currentProfile = {
      username: user.username,
      displayName: user.fullName,
      profileImage: user.imageUrl,
    };

    const lastProfile = profileChangeRef.current;
    const hasChanged = (
      lastProfile.username !== currentProfile.username ||
      lastProfile.displayName !== currentProfile.displayName ||
      lastProfile.profileImage !== currentProfile.profileImage
    );

    // Rate limit sync operations (minimum 5 seconds between syncs)
    const now = Date.now();
    const timeSinceLastSync = now - lastProfile.lastSyncTime;
    const MIN_SYNC_INTERVAL = 5000;

    if (hasChanged && timeSinceLastSync >= MIN_SYNC_INTERVAL) {
      // Check sync guard to prevent concurrent operations
      if (syncInProgressRef.current) return;
      
      // Set sync guard
      syncInProgressRef.current = true;
      
      // Update ref to prevent immediate re-sync
      profileChangeRef.current = {
        ...currentProfile,
        lastSyncTime: now,
      };

      // Sync to database
      updateDatabaseProfile.mutate({
        username: user.username || undefined,
        displayName: user.fullName || undefined,
        profileImage: user.imageUrl || undefined,
      });
    } else if (!hasChanged) {
      // Update ref with current values (no sync needed)
      profileChangeRef.current = {
        ...currentProfile,
        lastSyncTime: lastProfile.lastSyncTime,
      };
    }
  }, [user, isLoaded, isSyncing, updateDatabaseProfile]);

  // Auto-sync when Clerk profile changes are detected
  useEffect(() => {
    if (!isLoaded || !user) return undefined;
    
    // Use a timeout to debounce the sync check
    const timeoutId = setTimeout(checkAndSyncProfile, 100);
    
    return () => clearTimeout(timeoutId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.username, user?.fullName, user?.imageUrl, user?.id, isLoaded, checkAndSyncProfile]);

  // Handle profile image sync (special case for Base64 images)
  const updateProfileImage = useCallback(async (base64Image: string) => {
    if (!user) return false;

    try {
      setIsSyncing(true);
      setSyncError(null);

      // Update database with Base64 image
      await updateDatabaseProfile.mutateAsync({
        profileImage: base64Image,
      });

      // Note: Syncing Base64 image to Clerk would require conversion to blob/file
      // and using Clerk's setProfileImage method. This is more complex and
      // should be handled separately if needed.

      return true;
    } catch (error) {
      console.error('Profile image update failed:', error);
      setSyncError(error instanceof Error ? error.message : '프로필 이미지 업데이트에 실패했습니다');
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, [user, updateDatabaseProfile]);

  return {
    // State
    isSyncing: isSyncing || updateDatabaseProfile.isPending,
    syncError,
    
    // Actions
    updateProfile,
    syncToClerk,
    syncToDatabase,
    updateProfileImage,
    
    // Direct database update (without Clerk sync)
    updateDatabaseOnly: (data: ProfileSyncData) => 
      updateProfile(data, { syncToClerk: false, syncToDatabase: true }),
    
    // Direct Clerk update (without database sync)
    updateClerkOnly: (data: ProfileSyncData) => 
      updateProfile(data, { syncToClerk: true, syncToDatabase: false }),
  };
}

/**
 * Hook for handling profile image uploads with Base64 encoding
 */
export function useProfileImageUpload() {
  const { updateProfileImage } = useProfileSync();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadImage = useCallback(async (file: File) => {
    if (!file) return null;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadError('이미지 파일만 업로드할 수 있습니다');
      return null;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('이미지 크기는 2MB 이하여야 합니다');
      return null;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      // Convert to Base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Update profile with Base64 image
      const success = await updateProfileImage(base64);
      
      if (success) {
        return base64;
      } else {
        setUploadError('이미지 업로드에 실패했습니다');
        return null;
      }
    } catch (error) {
      console.error('Image upload failed:', error);
      setUploadError('이미지 처리 중 오류가 발생했습니다');
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [updateProfileImage]);

  return {
    uploadImage,
    isUploading,
    uploadError,
    clearError: () => setUploadError(null),
  };
}