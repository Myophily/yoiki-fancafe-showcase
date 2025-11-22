'use client';

import { useEffect, useCallback } from 'react';
import { useUserInteraction } from '@/contexts/UserInteractionContext';

interface UseViewTrackingOptions {
  type: 'post' | 'closet';
  id: string; // Changed from number to string for consistency
  threshold?: number; // Time in milliseconds to wait before counting as viewed
  trackAnonymous?: boolean; // Whether to track views for non-signed-in users
}

// SessionStorage keys for view tracking
const VIEWED_POSTS_KEY = 'yoiki_viewed_posts';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Helper functions for sessionStorage
function getViewedPosts(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = sessionStorage.getItem(VIEWED_POSTS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function markPostAsViewedInSession(postId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const viewedPosts = getViewedPosts();
    viewedPosts[postId] = Date.now();
    sessionStorage.setItem(VIEWED_POSTS_KEY, JSON.stringify(viewedPosts));
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Failed to save view to sessionStorage:', error);
    }
  }
}

function hasViewedInSession(postId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const viewedPosts = getViewedPosts();
    const viewTime = viewedPosts[postId];
    if (!viewTime) return false;
    
    // Check if view is still within session duration
    const isExpired = Date.now() - viewTime > SESSION_DURATION;
    if (isExpired) {
      // Remove expired entry
      delete viewedPosts[postId];
      sessionStorage.setItem(VIEWED_POSTS_KEY, JSON.stringify(viewedPosts));
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

// API call function
async function incrementPostViewCount(postId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/posts/${postId}/view`, {
      method: 'PATCH',
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    return result.success;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to increment view count:', error);
    }
    return false;
  }
}

/**
 * Hook to track when content is viewed
 */
export function useViewTracking({ 
  type, 
  id, 
  threshold = 2000, // 2 seconds
  trackAnonymous = true 
}: UseViewTrackingOptions) {
  const { markPostAsViewed, isPostViewed } = useUserInteraction();
  
  // Track view when component mounts and conditions are met
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    // Check if already viewed in this session
    const alreadyViewedInSession = type === 'post' && hasViewedInSession(id);
    const alreadyViewedByUser = !trackAnonymous && isPostViewed(id);
    
    const shouldTrack = !alreadyViewedInSession && (trackAnonymous || !alreadyViewedByUser);
    
    if (shouldTrack) {
      timeoutId = setTimeout(async () => {
        if (type === 'post') {
          // Mark as viewed locally for signed-in users
          markPostAsViewed(id);
          
          // Mark as viewed in session storage to prevent duplicates
          markPostAsViewedInSession(id);
          
          // Call API to increment view count on server
          const success = await incrementPostViewCount(id);
          if (success) {
          }
        }
        // For now, only tracking post views
        // Closet item views can be added later
      }, threshold);
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [type, id, threshold, trackAnonymous, markPostAsViewed, isPostViewed]);
  
  // Manual view tracking function
  const trackView = useCallback(async () => {
    if (type === 'post') {
      // Check if already viewed in session to prevent duplicates
      if (hasViewedInSession(id)) {
        return;
      }
      
      markPostAsViewed(id);
      markPostAsViewedInSession(id);
      
      // Call API to increment view count
      const success = await incrementPostViewCount(id);
    }
  }, [type, id, markPostAsViewed]);
  
  return {
    trackView,
    isViewed: type === 'post' ? (isPostViewed(id) || hasViewedInSession(id)) : false,
  };
}

/**
 * Hook specifically for post view tracking
 */
export function usePostViewTracking(postId: string, options?: Omit<UseViewTrackingOptions, 'type' | 'id'>) {
  return useViewTracking({
    type: 'post',
    id: postId,
    ...options,
  });
}

/**
 * Hook specifically for closet item view tracking
 */
export function useClosetViewTracking(itemId: string, options?: Omit<UseViewTrackingOptions, 'type' | 'id'>) {
  return useViewTracking({
    type: 'closet',
    id: itemId,
    ...options,
  });
}